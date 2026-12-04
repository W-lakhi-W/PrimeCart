from django.contrib.auth import authenticate, get_user_model, password_validation
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken


User = get_user_model()


def build_auth_response(user):
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": {
            "id": user.pk,
            "email": user.email,
            "fullName": user.get_full_name() or user.email,
            "isStaff": user.is_staff,
        },
    }


class SignupSerializer(serializers.Serializer):
    fullName = serializers.CharField(max_length=150)
    email = serializers.EmailField(max_length=150)
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
        style={"input_type": "password"},
    )

    def validate_email(self, email):
        email = User.objects.normalize_email(email).strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )
        return email

    def validate_fullName(self, full_name):
        full_name = full_name.strip()
        if not full_name:
            raise serializers.ValidationError("Enter your name.")
        return full_name

    def validate(self, attrs):
        first_name, _, last_name = attrs["fullName"].partition(" ")
        candidate = User(
            username=attrs["email"],
            email=attrs["email"],
            first_name=first_name,
            last_name=last_name,
        )
        try:
            password_validation.validate_password(
                attrs["password"],
                user=candidate,
            )
        except DjangoValidationError as exc:
            raise serializers.ValidationError(
                {"password": list(exc.messages)}
            ) from exc
        return attrs

    def create(self, validated_data):
        first_name, _, last_name = validated_data["fullName"].partition(" ")
        return User.objects.create_user(
            username=validated_data["email"],
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=first_name,
            last_name=last_name,
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=150)
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False,
        style={"input_type": "password"},
    )

    def validate(self, attrs):
        email = User.objects.normalize_email(attrs["email"]).strip().lower()
        authenticated_user = None
        matching_users = User.objects.filter(email__iexact=email).order_by("pk")
        for user in matching_users:
            authenticated_user = authenticate(
                request=self.context.get("request"),
                username=user.get_username(),
                password=attrs["password"],
            )
            if authenticated_user is not None:
                break

        if authenticated_user is None:
            raise serializers.ValidationError(
                {"detail": "Email or password is incorrect."}
            )
        return {"user": authenticated_user}
