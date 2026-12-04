const OrderTimeline = ({ status }) => {
  const steps = [
    { status: "Order Placed", label: "Placed" },
    { status: "Packed", label: "Packed" },
    { status: "Shipped", label: "Shipped" },
    { status: "Out For Delivery", label: "Out For Delivery" },
    { status: "Delivered", label: "Delivered" },
  ];

if (status === "Cancelled") {
  return (
    <div className="bg-card shadow-md rounded-xl p-6">

      <h2 className="text-2xl font-bold mb-6">
        Order Tracking
      </h2>

      <div className="bg-danger-subtle border border-danger-soft rounded-xl p-6">

        <h3 className="text-danger-text text-xl font-bold">
          ❌ Order Cancelled
        </h3>

        <p className="text-content-secondary mt-3">
          This order has been cancelled successfully.
        </p>

      </div>

    </div>
  );
}

  const currentStep = steps.findIndex((step) => step.status === status);

  return (
    <div className="bg-card shadow-md rounded-xl p-6">

      <h2 className="text-2xl font-bold mb-8">
        Order Tracking
      </h2>

      <div className="space-y-6">

        {steps.map((step, index) => {

          const completed = index <= currentStep;

          return (
            <div
              key={step.status}
              className="flex items-center gap-5"
            >

              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-on-strong font-bold ${
                  completed
                    ? "bg-success"
                    : "bg-surface-subtle"
                }`}
              >
                ✓
              </div>

              <div>

                <h3
                  className={`font-semibold ${
                    completed
                      ? "text-success-text"
                      : "text-content-muted"
                  }`}
                >
                  {step.label}
                </h3>

              </div>

            </div>
          );

        })}

      </div>

    </div>
  );
};

export default OrderTimeline;