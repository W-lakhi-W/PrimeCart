import json
from decimal import Decimal
from urllib.error import URLError
from urllib.request import Request, urlopen

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from store.models import Product


class Command(BaseCommand):
    help = "Import the storefront demo catalog from DummyJSON into the database."

    def handle(self, *args, **options):
        request = Request(
            "https://dummyjson.com/products?limit=100",
            headers={"User-Agent": "PrimeCart/1.0"},
        )
        try:
            with urlopen(request, timeout=20) as response:
                payload = json.load(response)
        except (URLError, TimeoutError, json.JSONDecodeError) as exc:
            raise CommandError(
                f"Could not download the product catalog: {exc}"
            ) from exc

        products = payload.get("products")
        if not isinstance(products, list):
            raise CommandError("The product service returned an invalid response.")

        with transaction.atomic():
            for item in products:
                Product.objects.update_or_create(
                    id=item["id"],
                    defaults={
                        "title": item["title"],
                        "description": item.get("description", ""),
                        "category": item["category"],
                        "price": Decimal(str(item["price"])),
                        "discount_percentage": Decimal(
                            str(item.get("discountPercentage", 0))
                        ),
                        "rating": Decimal(str(item.get("rating", 0))),
                        "stock": item.get("stock", 0),
                        "brand": item.get("brand", ""),
                        "thumbnail": item.get("thumbnail", ""),
                        "images": item.get("images", []),
                    },
                )

            if not Product.objects.filter(featured=True).exists():
                featured_ids = list(
                    Product.objects.order_by("id")
                    .values_list("id", flat=True)[:8]
                )
                Product.objects.filter(id__in=featured_ids).update(featured=True)
            if not Product.objects.filter(trending=True).exists():
                trending_ids = list(
                    Product.objects.order_by("-rating", "id")
                    .values_list("id", flat=True)[:4]
                )
                Product.objects.filter(id__in=trending_ids).update(trending=True)

        self.stdout.write(
            self.style.SUCCESS(f"Imported or updated {len(products)} products.")
        )
