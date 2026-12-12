import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import {
  ArrowLeft,
  UserPlus,
  Phone,
  IndianRupee,
  User,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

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

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 10);

      setFormData((prev) => ({
        ...prev,
        phone: digitsOnly,
      }));
    } else if (name === "totalAmount") {
      setFormData((prev) => ({
        ...prev,
        totalAmount: value,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setError("");
  };

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    if (formData.name.trim().length < 2) {
      newErrors.name = "Name must contain at least 2 characters.";
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone =
        "Enter a valid 10-digit Indian mobile number.";
    }

    if (!formData.clothesDetails.trim()) {
      newErrors.clothesDetails =
        "Please enter clothes details.";
    }

    if (
      formData.totalAmount === "" ||
      !Number.isFinite(Number(formData.totalAmount)) ||
      Number(formData.totalAmount) < 0
    ) {
      newErrors.totalAmount =
        "Please enter a valid amount (zero or more).";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      await api.post("/customers", {
        ...formData,
        name: formData.name.trim(),
        phone: formData.phone,
        clothesDetails: formData.clothesDetails.trim(),
        totalAmount: Number(formData.totalAmount),
        notes: formData.notes.trim(),
      });

      window.alert("Customer successfully added!");
      navigate("/");
    } catch (err) {
      console.error("Add customer error:", err);

      setError(
        err.response?.data?.message ||
        "Customer add nahi ho paya."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full border rounded-xl p-3 text-sm bg-white outline-none transition ${
      errors[field]
        ? "border-red-400 focus:ring-4 focus:ring-red-100"
        : "border-slate-300 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100"
    }`;

  const labelClass = "block text-sm font-semibold text-slate-800 mb-2";

  return (
    <div className="min-h-screen bg-[#f3f6f4] px-4 py-6 sm:px-8 sm:py-10">
      <div className="max-w-2xl mx-auto">

        {/* Back Button */}
        <button
          type="button"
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
              <UserPlus size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                Add New Customer
              </h1>

              <p className="text-sm text-slate-500 mt-0.5">
                Enter customer and clothes details
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">

            {/* Customer Name */}
            <div>
              <label htmlFor="name" className={labelClass}>
                Customer Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter customer name"
                  maxLength={80}
                  className={`${inputClass("name")} pl-11`}
                />
              </div>

              {errors.name && (
                <p className="flex items-center gap-1.5 text-red-600 text-xs mt-2">
                  <AlertCircle size={13} className="shrink-0" />
                  {errors.name}
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="phone" className={labelClass}>
                Mobile Number <span className="text-red-500">*</span>
              </label>

              <div className={`flex items-center border rounded-xl overflow-hidden bg-white transition ${
                errors.phone
                  ? "border-red-400"
                  : "border-slate-300 focus-within:border-emerald-600 focus-within:ring-4 focus-within:ring-emerald-100"
              }`}>

                <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border-r border-slate-200 text-slate-700 text-sm font-semibold">
                  <Phone size={16} />
                  <span>+91</span>
                </div>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="98765 43210"
                  maxLength={10}
                  className="w-full min-w-0 p-3 text-sm outline-none bg-white tracking-wider"
                />

                {formData.phone.length === 10 && (
                  <CheckCircle
                    size={20}
                    className="text-emerald-600 mr-3 shrink-0"
                  />
                )}
              </div>

              <div className="flex justify-between mt-2">
                <p className="text-xs text-slate-400">
                  Enter 10-digit Indian mobile number
                </p>

                <p className="text-xs text-slate-400">
                  {formData.phone.length}/10
                </p>
              </div>

              {errors.phone && (
                <p className="flex items-center gap-1.5 text-red-600 text-xs mt-2">
                  <AlertCircle size={13} className="shrink-0" />
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Clothes Details */}
            <div>
              <label htmlFor="clothesDetails" className={labelClass}>
                Clothes Details <span className="text-red-500">*</span>
              </label>

              <textarea
                id="clothesDetails"
                name="clothesDetails"
                value={formData.clothesDetails}
                onChange={handleChange}
                placeholder="Example: 2 Shirts and 1 Pant"
                rows={3}
                maxLength={500}
                className={inputClass("clothesDetails")}
              />

              {errors.clothesDetails && (
                <p className="flex items-center gap-1.5 text-red-600 text-xs mt-2">
                  <AlertCircle size={13} className="shrink-0" />
                  {errors.clothesDetails}
                </p>
              )}
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="totalAmount" className={labelClass}>
                Total Amount <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <IndianRupee
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="totalAmount"
                  name="totalAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.totalAmount}
                  onChange={handleChange}
                  placeholder="Enter total amount"
                  className={`${inputClass("totalAmount")} pl-11`}
                />
              </div>

              {errors.totalAmount && (
                <p className="flex items-center gap-1.5 text-red-600 text-xs mt-2">
                  <AlertCircle size={13} className="shrink-0" />
                  {errors.totalAmount}
                </p>
              )}
            </div>

            {/* Status */}
            <div>
              <label htmlFor="status" className={labelClass}>
                Order Status <span className="text-red-500">*</span>
              </label>

              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={inputClass("status")}
              >
                <option value="Pending">Pending</option>
                <option value="Ready">Ready</option>
                <option value="Collected">Collected</option>
              </select>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className={labelClass}>
                Notes (Optional)
              </label>

              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Additional information..."
                rows={2}
                maxLength={1000}
                className={inputClass("notes")}
              />
            </div>

            {/* Server Error */}
            {error && (
              <div className="bg-red-50 text-red-700 border border-red-100 rounded-xl p-3 flex items-start gap-2 text-sm">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl p-3.5 shadow-[0_8px_16px_-8px_rgba(4,120,87,0.7)] transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Saving Customer..." : "Save Customer"}
            </button>

            <p className="text-center text-xs text-slate-400">
              Fields marked with * are required.
            </p>

          </form>
        </div>
      </div>
    </div>
  );
}

export default AddCustomer;