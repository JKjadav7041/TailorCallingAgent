
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { ArrowLeft, UserPlus } from "lucide-react";

function AddCustomer() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    clothesDetails: "",
    totalAmount: "",
    status: "Pending",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await api.post("/customers", {
        ...formData,
        totalAmount: Number(formData.totalAmount),
      });

      alert("Customer successfully added!");
      navigate("/");
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Customer add nahi ho paya."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="max-w-2xl mx-auto">

        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-slate-500 mb-6"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl border p-6 sm:p-8">

          <div className="flex items-center gap-3 mb-7">
            <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl">
              <UserPlus size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold">Add New Customer</h1>
              <p className="text-sm text-slate-400">
                Enter customer and clothes details
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-medium mb-2">
                Customer Name
              </label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter customer name"
                required
                className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Mobile Number
              </label>
              <input
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter mobile number"
                required
                className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Clothes Details
              </label>
              <textarea
                name="clothesDetails"
                value={formData.clothesDetails}
                onChange={handleChange}
                placeholder="Example: 2 Shirts and 1 Pant"
                required
                rows={3}
                className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Total Amount (₹)
              </label>
              <input
                name="totalAmount"
                type="number"
                min="0"
                value={formData.totalAmount}
                onChange={handleChange}
                placeholder="Enter amount"
                required
                className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Order Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Pending">Pending</option>
                <option value="Ready">Ready</option>
                <option value="Collected">Collected</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Notes (Optional)
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Additional information..."
                rows={2}
                className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl p-3 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Customer"}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}

export default AddCustomer;
