import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";


import {
  Menu,
  X,
  LayoutDashboard,
  Users,
  Phone,
  Settings,
  Search,
  Plus,
  Bell,
  IndianRupee,
  Shirt,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Pencil,
  Trash2,
  PhoneCall,
  Scissors,
} from "lucide-react";


import api from "./services/api";

const API_ORIGIN = new URL(
  import.meta.env.VITE_API_URL
).origin;

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Customer selection
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [queue, setQueue] = useState(null);
  const [queueLoading, setQueueLoading] = useState(false);
  const [queueError, setQueueError] = useState("");

  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState("");

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/customers");
      const data = response.data.data || [];

      setCustomers(data);

      // Keep only IDs that still exist
      setSelectedCustomers((prev) =>
        prev.filter((id) => data.some((customer) => customer._id === id))
      );
    } catch (err) {
      console.error("Fetch customers error:", err);
      setError("Customers load nahi ho paye. Backend check karo.");
    } finally {
      setLoading(false);
    }
  };

  // Delete customer
  const handleDeleteCustomer = async (id, name) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${name}?`
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/customers/${id}`);

      setCustomers((prev) =>
        prev.filter((customer) => customer._id !== id)
      );

      setSelectedCustomers((prev) =>
        prev.filter((selectedId) => selectedId !== id)
      );

      window.alert("Customer deleted successfully!");
    } catch (err) {
      console.error("Delete customer error:", err);
      window.alert(
        err.response?.data?.message || "Customer delete nahi ho paya."
      );
    }
  };

  // Select or unselect one customer
  const handleSelectCustomer = (customerId) => {
    setSelectedCustomers((prev) =>
      prev.includes(customerId)
        ? prev.filter((id) => id !== customerId)
        : [...prev, customerId]
    );
  };

  // Select all visible customers
  const handleSelectAll = (visibleCustomers) => {
    const visibleIds = visibleCustomers.map(
      (customer) => customer._id
    );

    const allSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedCustomers.includes(id));

    if (allSelected) {
      setSelectedCustomers((prev) =>
        prev.filter((id) => !visibleIds.includes(id))
      );
    } else {
      setSelectedCustomers((prev) =>
        [...new Set([...prev, ...visibleIds])]
      );
    }
  };
  // Create Calling Queue
  const handleCreateQueue = async () => {
    if (selectedCustomerData.length === 0) {
      window.alert("Please select customers first.");
      return;
    }

    if (selectedCustomerData.length > 5) {
      window.alert("You can select maximum 5 customers.");
      return;
    }

    const notReady = selectedCustomerData.filter(
      (customer) => customer.status !== "Ready"
    );

    if (notReady.length > 0) {
      window.alert(
        "Only Ready customers can be added to calling queue."
      );
      return;
    }

    try {
      setQueueLoading(true);
      setQueueError("");

      const response = await api.post("/call-queues", {
        customerIds: selectedCustomerData.map(
          (customer) => customer._id
        ),
      });

      setQueue(response.data.data);

      window.alert("Calling queue created successfully!");
    } catch (error) {
      console.error("Queue creation error:", error);

      setQueueError(
        error.response?.data?.message ||
        "Calling queue create nahi hui."
      );
    } finally {
      setQueueLoading(false);
    }
  };


  // START QUEUE
  const handleStartQueue = async () => {
    if (!queue?._id) return;

    try {
      const response = await api.patch(
        `/call-queues/${queue._id}/start`
      );
      setQueue(response.data.data);
    } catch (error) {
      window.alert(
        error.response?.data?.message || "Failed to start queue."
      );
    }
  };

  // PAUSE QUEUE
  const handlePauseQueue = async () => {
    if (!queue?._id) return;

    try {
      const response = await api.patch(
        `/call-queues/${queue._id}/pause`
      );
      setQueue(response.data.data);
    } catch (error) {
      window.alert(
        error.response?.data?.message || "Failed to pause queue."
      );
    }
  };

  // RESUME QUEUE
  const handleResumeQueue = async () => {
    if (!queue?._id) return;

    try {
      const response = await api.patch(
        `/call-queues/${queue._id}/resume`
      );
      setQueue(response.data.data);
    } catch (error) {
      window.alert(
        error.response?.data?.message || "Failed to resume queue."
      );
    }
  };

  // STOP QUEUE
  const handleStopQueue = async () => {
    if (!queue?._id) return;

    const confirmStop = window.confirm(
      "Are you sure you want to stop this queue?"
    );

    if (!confirmStop) return;

    try {
      const response = await api.patch(
        `/call-queues/${queue._id}/stop`
      );
      setQueue(response.data.data);
    } catch (error) {
      window.alert(
        error.response?.data?.message || "Failed to stop queue."
      );
    }
  };

  // GENERATE GUJARATI AUDIO
  const handleGenerateAudio = async () => {
    if (!queue?._id) return;

    try {
      setAudioLoading(true);
      setAudioError("");

      const response = await api.post(
        `/call-queues/${queue._id}/generate-audio`
      );

      setQueue(response.data.data);

      const summary = response.data.summary;

      window.alert(
        `Audio Generation Completed!\n\n` +
        `Generated: ${summary.generated}\n` +
        `Failed: ${summary.failed}\n` +
        `Skipped: ${summary.skipped}`
      );
    } catch (error) {
      console.error("Audio generation error:", error);

      setAudioError(
        error.response?.data?.message ||
        "Gujarati audio generation failed."
      );
    } finally {
      setAudioLoading(false);
    }
  };


  useEffect(() => {
    fetchCustomers();
  }, []);

  // Search
  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Dashboard statistics
  const totalCustomers = customers.length;

  const readyCustomers = customers.filter(
    (customer) => customer.status === "Ready"
  ).length;

  const pendingCustomers = customers.filter(
    (customer) => customer.status === "Pending"
  ).length;

  const totalAmount = customers.reduce(
    (total, customer) => total + Number(customer.totalAmount || 0),
    0
  );

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Customers", icon: Users },
    { name: "Calling", icon: Phone },
    { name: "Settings", icon: Settings },
  ];

  const changePage = (page) => {
    setActivePage(page);
    setMobileMenu(false);
  };

  // Selected customers currently in database
  const selectedCustomerData = customers.filter((customer) =>
    selectedCustomers.includes(customer._id)
  );

  // (UI only) values used for the status bar and progress bars
  const collectedCustomers = totalCustomers - readyCustomers - pendingCustomers;
  const percentOf = (count) =>
    totalCustomers ? (count / totalCustomers) * 100 : 0;
  const selectionPercent = Math.min((selectedCustomerData.length / 5) * 100, 100);

  return (
    <div className="min-h-screen bg-[#f3f6f4] text-slate-800">

      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-20 flex items-center justify-between bg-white/90 backdrop-blur px-4 py-3 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Scissors size={18} />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">
            TailorCall
          </h1>
        </div>

        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="p-2 rounded-xl hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky lg:top-0 lg:h-screen inset-y-0 left-0 z-40 w-72 lg:w-64 shrink-0 bg-white border-r border-slate-200 p-5 flex flex-col transform transition-transform duration-300 ${mobileMenu
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
            }`}
        >
          <div className="hidden lg:flex items-center gap-3 mb-10">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Scissors size={21} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 leading-tight">
                TailorCall
              </h1>
              <p className="text-xs text-slate-400">
                Smart Calling Assistant
              </p>
            </div>
          </div>

          <div className="lg:hidden flex justify-between items-center mb-8">
            <h1 className="text-xl font-extrabold text-emerald-700">
              TailorCall
            </h1>

            <button
              onClick={() => setMobileMenu(false)}
              className="p-2 rounded-xl hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X />
            </button>
          </div>

          <p className="text-xs font-semibold text-slate-400 mb-3 px-1">
            Menu
          </p>

          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => changePage(item.name)}
                  className={`relative w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                    }`}
                >
                  {isActive && (
                    <span className="absolute -left-5 top-3 bottom-3 w-1 rounded-r-full bg-emerald-600" />
                  )}
                  <Icon size={19} />
                  {item.name}

                  {item.name === "Calling" && selectedCustomers.length > 0 && (
                    <span className="ml-auto bg-emerald-600 text-white text-xs font-bold rounded-full px-2 py-0.5">
                      {selectedCustomers.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
            <Avatar name="Hansaben" size={40} />
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate">
                Hansaben
              </p>
              <p className="text-xs text-slate-400">Owner</p>
            </div>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {mobileMenu && (
          <div
            className="fixed inset-0 bg-black/30 z-30 lg:hidden"
            onClick={() => setMobileMenu(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0">

          {/* Desktop Navbar */}
          <header className="hidden lg:flex sticky top-0 z-20 bg-[#f3f6f4]/85 backdrop-blur border-b border-slate-200 px-8 py-4 items-center justify-between">
            <div>
              <h2 className="font-bold text-lg text-slate-900">{activePage}</h2>
              <p className="text-xs text-slate-400">
                Manage your tailoring business
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button className="p-2.5 rounded-xl hover:bg-white" aria-label="Notifications">
                <Bell size={20} className="text-slate-500" />
              </button>

              <div className="flex items-center gap-3">
                <Avatar name="Hansaben" size={40} />

                <div>
                  <p className="text-sm font-semibold">Hansaben</p>
                  <p className="text-xs text-slate-400">Owner</p>
                </div>
              </div>
            </div>
          </header>

          <div className={`p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto ${selectedCustomers.length > 0 ? "pb-28 sm:pb-8" : ""}`}>

            {/* Welcome Section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  Hello, Hansaben 👋
                </h2>

                <p className="text-slate-500 mt-1.5 text-sm">
                  Welcome to your TailorCall dashboard.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={fetchCustomers}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 bg-white border border-slate-200 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-slate-50 disabled:opacity-50 shadow-sm"
                >
                  <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                  Refresh
                </button>

                <Link
                  to="/add-customer"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_8px_16px_-8px_rgba(4,120,87,0.7)] transition"
                >
                  <Plus size={18} />
                  Add Customer
                </Link>
              </div>
            </div>

            {/* Dashboard */}
            {activePage === "Dashboard" && (
              <>
                {/* Calling Banner (hero) */}
                <div
                  className="relative overflow-hidden rounded-3xl p-6 sm:p-9 text-white mb-6"
                  style={{
                    background:
                      "radial-gradient(520px circle at 92% -10%, rgba(255,255,255,0.16), transparent 60%), radial-gradient(460px circle at 0% 125%, rgba(226,170,50,0.3), transparent 60%), linear-gradient(135deg, #0b6b52, #07402f)",
                  }}
                >
                  {/* tailor's stitch line */}
                  <div className="pointer-events-none absolute inset-2.5 rounded-2xl border-[1.5px] border-dashed border-white/30" />

                  <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="max-w-xl">
                      <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                        {readyCustomers > 0
                          ? `${readyCustomers} ${readyCustomers === 1 ? "order is" : "orders are"} ready for pickup`
                          : "Ready to notify customers?"}
                      </h2>

                      <p className="text-emerald-50/80 text-sm mt-3 max-w-md">
                        Start your automated Gujarati voice calling process.
                      </p>
                    </div>

                    <button
                      onClick={() => changePage("Calling")}
                      className="bg-white hover:bg-emerald-50 text-emerald-800 px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition"
                    >
                      <Phone size={18} />
                      Start Calling
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">

                  <StatCard
                    title="Total Customers"
                    value={totalCustomers}
                    icon={<Users size={20} />}
                    color="blue"
                    hint="Across all orders"
                  />

                  <StatCard
                    title="Ready Clothes"
                    value={readyCustomers}
                    icon={<CheckCircle size={20} />}
                    color="green"
                    hint="Waiting for pickup"
                  />

                  <StatCard
                    title="Pending Orders"
                    value={pendingCustomers}
                    icon={<Clock size={20} />}
                    color="orange"
                    hint="Still being stitched"
                  />

                  <StatCard
                    title="Total Amount"
                    value={totalAmount}
                    prefix="₹"
                    icon={<IndianRupee size={20} />}
                    color="purple"
                    hint="Combined order value"
                  />

                </div>

                {/* Order status + selection */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">

                  <SpotlightCard className="p-5">
                    <h3 className="font-bold">Order status</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {totalCustomers} {totalCustomers === 1 ? "order" : "orders"} in total
                    </p>

                    <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <span
                        className="block h-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${percentOf(pendingCustomers)}%` }}
                      />
                      <span
                        className="block h-full bg-emerald-600 transition-all duration-500"
                        style={{ width: `${percentOf(readyCustomers)}%` }}
                      />
                      <span
                        className="block h-full bg-blue-500 transition-all duration-500"
                        style={{ width: `${percentOf(collectedCustomers)}%` }}
                      />
                    </div>

                    <ul className="mt-5 space-y-3 text-sm">
                      {[
                        ["Pending", pendingCustomers, "bg-amber-400"],
                        ["Ready", readyCustomers, "bg-emerald-600"],
                        ["Collected", collectedCustomers, "bg-blue-500"],
                      ].map(([label, count, dot]) => (
                        <li key={label} className="flex items-center justify-between">
                          <span className="flex items-center gap-2.5 text-slate-500">
                            <span className={`w-2.5 h-2.5 rounded-full ${dot}`} />
                            {label}
                          </span>
                          <span className="font-bold">{count}</span>
                        </li>
                      ))}
                    </ul>
                  </SpotlightCard>

                  <SpotlightCard className="p-5 lg:col-span-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-bold">Selected for calling</h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {selectedCustomerData.length} of 5 customers
                        </p>
                      </div>

                      <button
                        onClick={() => changePage("Calling")}
                        disabled={selectedCustomerData.length === 0}
                        className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition"
                      >
                        <PhoneCall size={16} />
                        Review queue
                      </button>
                    </div>

                    <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <span
                        className="block h-full bg-emerald-600 transition-all duration-500"
                        style={{ width: `${selectionPercent}%` }}
                      />
                    </div>

                    {selectedCustomerData.length === 0 ? (
                      <p className="text-sm text-slate-500 mt-5">
                        No customers selected yet. Tick the customers below to add them to a calling queue.
                      </p>
                    ) : (
                      <ul className="mt-5 flex flex-wrap gap-2">
                        {selectedCustomerData.map((customer) => (
                          <li
                            key={customer._id}
                            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white pl-1.5 pr-3 py-1.5"
                          >
                            <Avatar name={customer.name} size={28} />
                            <span className="text-sm font-semibold">{customer.name}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </SpotlightCard>
                </div>

                <CustomerSection
                  customers={customers.slice(0, 5)}
                  loading={loading}
                  error={error}
                  selectedCustomers={selectedCustomers}
                  onSelectCustomer={handleSelectCustomer}
                  onSelectAll={handleSelectAll}
                  onDelete={handleDeleteCustomer}
                  onViewAll={() => changePage("Customers")}
                />
              </>
            )}

            {/* Customers Page */}
            {activePage === "Customers" && (
              <CustomerSection
                customers={filteredCustomers}
                loading={loading}
                error={error}
                search={search}
                setSearch={setSearch}
                showSearch={true}
                selectedCustomers={selectedCustomers}
                onSelectCustomer={handleSelectCustomer}
                onSelectAll={handleSelectAll}
                onDelete={handleDeleteCustomer}
                onRefresh={fetchCustomers}
              />
            )}


            {/* Calling Page */}
            {activePage === "Calling" && (
              <div className="space-y-6">

                {/* Header */}
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold">
                        Automated Calling
                      </h2>
                      <p className="text-sm text-slate-500 mt-1.5">
                        Manage your customer calling queue.
                      </p>
                    </div>

                    <div className="sm:w-56">
                      <div className="flex items-baseline justify-between">
                        <p className="text-xs font-semibold text-slate-500">
                          Selected Customers
                        </p>
                        <p className="text-lg font-extrabold text-emerald-700">
                          {selectedCustomerData.length}
                          <span className="text-sm font-semibold text-slate-400">/5</span>
                        </p>
                      </div>

                      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <span
                          className="block h-full bg-emerald-600 transition-all duration-500"
                          style={{ width: `${selectionPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-start gap-2.5 bg-amber-50 text-amber-800 rounded-xl p-4 text-sm">
                    <AlertCircle size={18} className="shrink-0 mt-0.5" />
                    <p>
                      Actual phone calling is not connected yet.
                      This step only creates your calling queue.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">

                  {/* Selected Customers */}
                  <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 sm:p-6">
                    <div className="flex items-center justify-between mb-5">
                      <h3 className="text-lg font-bold">
                        Selected Customers
                      </h3>
                      <span className="text-sm text-slate-500">
                        {selectedCustomerData.length} customers
                      </span>
                    </div>

                    {selectedCustomerData.length === 0 ? (
                      <div className="text-center py-10">
                        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                          <Users size={26} />
                        </div>
                        <p className="font-bold">No customers selected</p>
                        <p className="text-sm text-slate-400 mt-1">
                          Go to Customers and select customers first.
                        </p>
                        <button
                          onClick={() => changePage("Customers")}
                          className="mt-5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
                        >
                          Select Customers
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedCustomerData.map((customer) => (
                          <div
                            key={customer._id}
                            className="border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Avatar name={customer.name} size={42} />

                              <div className="min-w-0">
                                <p className="font-semibold truncate">
                                  {customer.name}
                                </p>
                                <p className="text-sm text-slate-500">
                                  {customer.phone}
                                </p>
                                <p className="text-xs text-slate-400 mt-0.5 truncate">
                                  {customer.clothesDetails}
                                </p>
                              </div>
                            </div>

                            <div className="text-right shrink-0 space-y-1">
                              <p className="font-bold text-sm">
                                ₹{Number(customer.totalAmount).toLocaleString("en-IN")}
                              </p>
                              <StatusBadge status={customer.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Create Queue Button */}
                    <button
                      onClick={handleCreateQueue}
                      disabled={
                        queueLoading ||
                        selectedCustomerData.length === 0 ||
                        selectedCustomerData.length > 5
                      }
                      className="mt-6 w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl py-3.5 font-semibold flex items-center justify-center gap-2 shadow-[0_8px_16px_-8px_rgba(4,120,87,0.7)] transition"
                    >
                      <PhoneCall size={19} />
                      {queueLoading ? "Creating Queue..." : "Create Calling Queue"}
                    </button>

                    {queueError && (
                      <p className="text-red-600 text-sm mt-3">
                        {queueError}
                      </p>
                    )}
                  </div>


                  {/* Created Queue */}
                  {queue ? (
                    <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 sm:p-6">

                      {/* Queue Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-lg font-bold">
                            Calling Queue
                          </h3>
                          <p className="text-xs text-slate-400 mt-1 break-all">
                            Queue ID: {queue._id}
                          </p>
                        </div>

                        <span className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize w-fit ${queue.status === "running"
                          ? "bg-emerald-50 text-emerald-700"
                          : queue.status === "paused"
                            ? "bg-amber-50 text-amber-700"
                            : queue.status === "stopped"
                              ? "bg-red-50 text-red-700"
                              : queue.status === "completed"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-slate-100 text-slate-600"
                          }`}>
                          {queue.status}
                        </span>
                      </div>

                      {/* Queue Controls */}

                      {/* Generate Audio Button */}
                      {queue.status === "pending" && (
                        <button
                          onClick={handleGenerateAudio}
                          disabled={audioLoading}
                          className="w-full mb-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl py-3 font-semibold transition flex items-center justify-center gap-2"
                        >
                          <RefreshCw
                            size={18}
                            className={audioLoading ? "animate-spin" : ""}
                          />

                          {audioLoading
                            ? "Generating Gujarati Audio..."
                            : "Generate Gujarati Audio"}
                        </button>
                      )}

                      {audioError && (
                        <p className="text-sm text-red-600 mb-3">
                          {audioError}
                        </p>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">

                        {queue.status === "pending" && (
                          <button
                            onClick={handleStartQueue}
                            disabled={audioLoading}
                            className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl py-3 font-semibold transition"
                          >
                            Start Queue
                          </button>
                        )}

                        {queue.status === "running" && (
                          <button
                            onClick={handlePauseQueue}
                            className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl py-3 font-semibold transition"
                          >
                            Pause Queue
                          </button>
                        )}

                        {queue.status === "paused" && (
                          <button
                            onClick={handleResumeQueue}
                            className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl py-3 font-semibold transition"
                          >
                            Resume Queue
                          </button>
                        )}

                        {["pending", "running", "paused"].includes(queue.status) && (
                          <button
                            onClick={handleStopQueue}
                            className="bg-red-600 hover:bg-red-700 text-white rounded-xl py-3 font-semibold transition"
                          >
                            Stop Queue
                          </button>
                        )}

                      </div>

                      {/* Customer List */}
                      <div className="mt-6">
                        <h4 className="font-semibold mb-3">
                          Queue Customers
                        </h4>

                        <div className="space-y-3">
                          {queue.calls?.map((call, index) => (
                            <div
                              key={call._id || index}
                              className="flex flex-col gap-3 border border-slate-200 rounded-2xl p-3.5"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                                  {index + 1}
                                </div>

                                <div className="min-w-0">
                                  <p className="font-semibold truncate">
                                    {call.customerName}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {call.phone}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between sm:justify-end gap-4">
                                <p className="font-semibold text-sm">
                                  ₹{Number(call.amount).toLocaleString("en-IN")}
                                </p>

                                <span className={`text-xs px-3 py-1 rounded-full font-semibold capitalize ${call.status === "completed"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : call.status === "failed"
                                    ? "bg-red-50 text-red-700"
                                    : call.status === "skipped"
                                      ? "bg-slate-100 text-slate-600"
                                      : "bg-amber-50 text-amber-700"
                                  }`}>
                                  {call.status}
                                </span>
                              </div>

                              {/* Audio Player */}
                              <div className="mt-3 w-full">

                                {call.audioStatus === "completed" && call.audioUrl ? (
                                  <div className="space-y-2">

                                    <p className="text-xs font-semibold text-emerald-700">
                                      <CheckCircle size={14} className="inline mr-1" />
                                      Gujarati Audio Ready
                                    </p>

                                    <audio
                                      controls
                                      preload="none"
                                      className="w-full h-10"
                                      src={`${API_ORIGIN}${call.audioUrl}`}
                                    />

                                  </div>
                                ) : call.audioStatus === "failed" ? (

                                  <p className="text-xs text-red-600">
                                    Audio generation failed: {call.audioError}
                                  </p>

                                ) : (

                                  <p className="text-xs text-slate-400">
                                    Audio not generated yet
                                  </p>

                                )}

                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Important Notice */}
                      <div className="mt-6 flex items-start gap-2.5 bg-amber-50 text-amber-800 rounded-xl p-4 text-sm">
                        <AlertCircle size={18} className="shrink-0 mt-0.5" />
                        <p>
                          Queue controls currently update database status only.
                          Actual phone calls are not connected yet.
                        </p>
                      </div>

                    </div>
                  ) : (
                    <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 sm:p-6 text-center py-12">
                      <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                        <PhoneCall size={26} />
                      </div>
                      <p className="font-bold">No queue yet</p>
                      <p className="text-sm text-slate-400 mt-1 max-w-xs mx-auto">
                        Create a calling queue and it will appear here with start, pause and stop controls.
                      </p>
                    </div>
                  )}

                </div>
              </div>
            )}


            {/* Settings */}
            {activePage === "Settings" && (
              <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 text-center py-14">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                  <Settings size={26} />
                </div>
                <h2 className="text-xl font-bold">Settings</h2>

                <p className="text-slate-500 text-sm mt-2">
                  Business and calling settings will be added here.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Mobile Selection Toolbar */}
      {selectedCustomers.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.25)] p-4 sm:hidden">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold text-emerald-700">
                {selectedCustomers.length} Selected
              </p>
              <p className="text-xs text-slate-500">
                Customers selected
              </p>
            </div>

            <button
              onClick={() => changePage("Calling")}
              className="bg-emerald-700 text-white rounded-xl px-4 py-3 flex items-center gap-2 text-sm font-semibold"
            >
              <PhoneCall size={17} />
              Continue
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

/* ------------------------------------------------------------------
   UI helpers (display only, no business logic)
------------------------------------------------------------------- */

// Card with a soft glow that follows the cursor
function SpotlightCard({ className = "", children }) {
  const cardRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = cardRef.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(240px circle at ${pos.x}px ${pos.y}px, rgba(4,120,87,0.10), transparent 70%)`,
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}

// Number that counts up to its value
function CountUp({ value, prefix = "" }) {
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const from = previous.current;
    const startedAt = performance.now();
    const duration = 800;
    let frame;

    const tick = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (target - from) * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        previous.current = target;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <>
      {prefix}
      {display.toLocaleString("en-IN")}
    </>
  );
}

// Round avatar with initials
const AVATAR_TINTS = [
  ["#e2f2ec", "#0b6b52"],
  ["#e5ecfa", "#2d5bc8"],
  ["#fcf0d4", "#8a5700"],
  ["#f0e8fa", "#6d3fb0"],
  ["#fbe8e9", "#a3262d"],
];

function Avatar({ name = "", size = 40 }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join("") || "?";

  const hash = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const [background, color] = AVATAR_TINTS[hash % AVATAR_TINTS.length];

  return (
    <div
      className="shrink-0 flex items-center justify-center rounded-full font-bold select-none"
      style={{ width: size, height: size, background, color, fontSize: size * 0.36 }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

// Order status pill
function StatusBadge({ status }) {
  const styles =
    status === "Ready"
      ? "bg-emerald-50 text-emerald-700"
      : status === "Collected"
        ? "bg-blue-50 text-blue-700"
        : "bg-amber-50 text-amber-700";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${styles}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

// Statistics Card
function StatCard({ title, value, prefix = "", icon, color, hint }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <SpotlightCard className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className={`p-2.5 rounded-xl ${colors[color]}`}>
          {icon}
        </div>
      </div>

      <h3 className="text-3xl font-extrabold tracking-tight mt-3">
        <CountUp value={value} prefix={prefix} />
      </h3>

      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </SpotlightCard>
  );
}

// Customer Table (desktop) + Cards (mobile)
function CustomerSection({
  customers,
  loading,
  error,
  search,
  setSearch,
  showSearch = false,
  selectedCustomers,
  onSelectCustomer,
  onSelectAll,
  onDelete,
  onViewAll,
  onRefresh,
}) {
  const allSelected =
    customers.length > 0 &&
    customers.every((customer) =>
      selectedCustomers.includes(customer._id)
    );

  const emptyState = (
    <div className="text-center py-12 px-4">
      <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4">
        <Shirt size={26} />
      </div>
      <p className="font-bold">No customers found</p>
      <p className="text-sm text-slate-400 mt-1">
        Add a customer or try a different search.
      </p>
    </div>
  );

  return (
    <section className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">

      {/* Table Header */}
      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">Customer Records</h2>

          <p className="text-xs text-slate-400 mt-1">
            {selectedCustomers.length} customers selected
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {showSearch && (
            <div className="relative flex-1 sm:flex-none">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search customer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm w-full sm:w-64 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition"
              />
            </div>
          )}

          {onRefresh && (
            <button
              onClick={onRefresh}
              className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
            >
              Refresh
            </button>
          )}

          {onViewAll && (
            <button
              onClick={onViewAll}
              className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
            >
              View All
            </button>
          )}
        </div>
      </div>

      {/* Selection Summary */}
      {selectedCustomers.length > 0 && (
        <div className="mx-4 sm:mx-6 mb-4 p-3 rounded-xl bg-emerald-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-sm font-semibold text-emerald-800">
            {selectedCustomers.length} customer(s) selected
          </p>

          <button
            onClick={() => {
              customers.forEach((customer) => {
                if (selectedCustomers.includes(customer._id)) {
                  onSelectCustomer(customer._id);
                }
              });
            }}
            className="text-sm text-emerald-700 font-semibold text-left sm:text-right hover:underline"
          >
            Clear visible selection
          </button>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm">

          <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
            <tr>
              <th className="px-6 py-3.5 border-y border-slate-200 w-14">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => onSelectAll(customers)}
                  aria-label="Select all visible customers"
                  className="w-[18px] h-[18px] accent-emerald-600 cursor-pointer"
                />
              </th>

              <th className="px-6 py-3.5 border-y border-slate-200">Customer</th>
              <th className="px-6 py-3.5 border-y border-slate-200">Phone</th>
              <th className="px-6 py-3.5 border-y border-slate-200">Clothes Details</th>
              <th className="px-6 py-3.5 border-y border-slate-200">Amount</th>
              <th className="px-6 py-3.5 border-y border-slate-200">Status</th>
              <th className="px-6 py-3.5 border-y border-slate-200">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {loading &&
              [0, 1, 2, 3].map((row) => (
                <tr key={`skeleton-${row}`}>
                  <td colSpan="7" className="px-6 py-4">
                    <div className="h-5 rounded-lg bg-slate-100 animate-pulse" />
                  </td>
                </tr>
              ))}

            {!loading && error && (
              <tr>
                <td colSpan="7" className="text-center py-10 text-red-500">
                  {error}
                </td>
              </tr>
            )}

            {!loading && !error && customers.length === 0 && (
              <tr>
                <td colSpan="7">{emptyState}</td>
              </tr>
            )}

            {!loading &&
              !error &&
              customers.map((customer) => (
                <tr
                  key={customer._id}
                  className={`hover:bg-slate-50 transition ${selectedCustomers.includes(customer._id)
                    ? "bg-emerald-50/60"
                    : ""
                    }`}
                >

                  {/* Individual Checkbox */}
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedCustomers.includes(customer._id)}
                      onChange={() => onSelectCustomer(customer._id)}
                      aria-label={`Select ${customer.name}`}
                      className="w-[18px] h-[18px] accent-emerald-600 cursor-pointer"
                    />
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={customer.name} size={36} />
                      <span className="font-semibold">{customer.name}</span>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                    {customer.phone}
                  </td>

                  <td className="px-6 py-4 text-slate-500 max-w-[240px]">
                    <p className="truncate" title={customer.clothesDetails}>
                      {customer.clothesDetails}
                    </p>
                  </td>

                  <td className="px-6 py-4 font-semibold whitespace-nowrap">
                    ₹{Number(customer.totalAmount).toLocaleString("en-IN")}
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge status={customer.status} />
                  </td>

                  {/* Edit and Delete */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">

                      <Link
                        to={`/edit-customer/${customer._id}`}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-sm font-medium transition"
                      >
                        <Pencil size={15} />
                        Edit
                      </Link>

                      <button
                        onClick={() =>
                          onDelete(customer._id, customer.name)
                        }
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium transition"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>

                    </div>
                  </td>

                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden px-4 pb-4 space-y-3">

        {loading &&
          [0, 1, 2].map((row) => (
            <div
              key={`card-skeleton-${row}`}
              className="border border-slate-200 rounded-2xl p-4 space-y-3 animate-pulse"
            >
              <div className="h-4 w-1/2 rounded bg-slate-100" />
              <div className="h-3 w-3/4 rounded bg-slate-100" />
              <div className="h-3 w-1/3 rounded bg-slate-100" />
            </div>
          ))}

        {!loading && error && (
          <p className="text-center py-8 text-red-500 text-sm">{error}</p>
        )}

        {!loading && !error && customers.length === 0 && emptyState}

        {!loading &&
          !error &&
          customers.map((customer) => {
            const isSelected = selectedCustomers.includes(customer._id);

            return (
              <div
                key={customer._id}
                className={`border rounded-2xl p-4 transition ${isSelected
                  ? "border-emerald-300 bg-emerald-50/60"
                  : "border-slate-200 bg-white"
                  }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onSelectCustomer(customer._id)}
                    aria-label={`Select ${customer.name}`}
                    className="w-[18px] h-[18px] accent-emerald-600 cursor-pointer mt-3"
                  />

                  <Avatar name={customer.name} size={42} />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold truncate">{customer.name}</p>
                      <StatusBadge status={customer.status} />
                    </div>
                    <p className="text-sm text-slate-500">{customer.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-2 mt-3 text-sm text-slate-500">
                  <Shirt size={15} className="shrink-0 mt-0.5" />
                  <p className="break-words min-w-0">{customer.clothesDetails}</p>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between">
                  <p className="font-extrabold">
                    ₹{Number(customer.totalAmount).toLocaleString("en-IN")}
                  </p>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/edit-customer/${customer._id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 text-sm font-medium"
                    >
                      <Pencil size={14} />
                      Edit
                    </Link>

                    <button
                      onClick={() =>
                        onDelete(customer._id, customer.name)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 text-red-600 text-sm font-medium"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </section>
  );
}

export default App;