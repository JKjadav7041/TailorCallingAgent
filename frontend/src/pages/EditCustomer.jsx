
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, LoaderCircle } from "lucide-react";
import api from "../services/api";

function EditCustomer() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    clothesDetails: "",
    totalAmount: "",
    status: "Pending",
    notes: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch existing customer
  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const response = await api.get(`/customers/${id}`);
        const customer = response.data.data;

        setFormData({
          name: customer.name || "",
          phone: customer.phone || "",
          clothesDetails: customer.clothesDetails || "",
          totalAmount: customer.totalAmount ?? "",
          status: customer.status || "Pending",
          notes: customer.notes || "",
        });
      } catch (err) {
        console.error(err);
        setError("Customer details load nahi ho payi.");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update customer
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      await api.put(`/customers/${id}`, {
        ...formData,
        totalAmount: Number(formData.totalAmount),
      });

      navigate("/");
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Customer update nahi ho paya."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoaderCircle className="animate-spin text-emerald-700" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
      <div className="max-w-2xl mx-auto">

        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-slate-500 mb-6 hover:text-emerald-700"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl border p-6 sm:p-8">

          <h1 className="text-2xl font-bold">Edit Customer</h1>
          <p className="text-sm text-slate-400 mt-1 mb-7">
            Update customer information
          </p>

          {error && (
            <p className="bg-red-50 text-red-600 p-3 rounded-xl text-sm mb-5">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <FormField label="Customer Name">
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="form-input"
                placeholder="Customer name"
              />
            </FormField>

            <FormField label="Mobile Number">
              <input
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                required
                className="form-input"
                placeholder="Mobile number"
              />
            </FormField>

            <FormField label="Clothes Details">
              <textarea
                name="clothesDetails"
                value={formData.clothesDetails}
                onChange={handleChange}
                required
                rows={3}
                className="form-input"
                placeholder="Clothes details"
              />
            </FormField>

            <FormField label="Total Amount (₹)">
              <input
                name="totalAmount"
                type="number"
                min="0"
                value={formData.totalAmount}
                onChange={handleChange}
                required
                className="form-input"
                placeholder="Total amount"
              />
            </FormField>

            <FormField label="Order Status">
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="form-input"
              >
                <option value="Pending">Pending</option>
                <option value="Ready">Ready</option>
                <option value="Collected">Collected</option>
              </select>
            </FormField>

            <FormField label="Notes (Optional)">
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={2}
                className="form-input"
                placeholder="Additional notes"
              />
            </FormField>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl p-3 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? "Updating..." : "Update Customer"}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}

export default EditCustomer;
