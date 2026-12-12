import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, LoaderCircle, Pencil, AlertCircle } from "lucide-react";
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
      <div className="min-h-screen bg-[#f3f6f4] flex items-center justify-center">
        <div className="text-center">
          <LoaderCircle className="animate-spin text-emerald-700 mx-auto" size={32} />
          <p className="text-sm text-slate-500 mt-3">Loading customer details...</p>
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full border border-slate-300 rounded-xl p-3 text-sm bg-white outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100";

  return (
    <div className="min-h-screen bg-[#f3f6f4] px-4 py-6 sm:px-8 sm:py-10">
      <div className="max-w-2xl mx-auto">

        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm mb-6 transition"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_14px_30px_-18px_rgba(15,23,42,0.2)] p-5 sm:p-8">

          {/* Header */}
          <div className="flex items-center gap-3.5 mb-8">
            <div className="bg-emerald-50 text-emerald-700 w-12 h-12 rounded-2xl flex items-center justify-center">
              <Pencil size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Edit Customer
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Update customer information
              </p>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 text-red-700 border border-red-100 p-3 rounded-xl text-sm mb-6">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <FormField label="Customer Name">
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className={inputClass}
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
                className={inputClass}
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
                className={inputClass}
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
                className={inputClass}
                placeholder="Total amount"
              />
            </FormField>

            <FormField label="Order Status">
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={inputClass}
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
                className={inputClass}
                placeholder="Additional notes"
              />
            </FormField>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl p-3.5 flex items-center justify-center gap-2 shadow-[0_8px_16px_-8px_rgba(4,120,87,0.7)] transition disabled:opacity-50 disabled:cursor-not-allowed"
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
      <label className="block text-sm font-semibold text-slate-800 mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}

export default EditCustomer;