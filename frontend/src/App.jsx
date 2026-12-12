
import { useEffect, useState } from "react";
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
} from "lucide-react";

import api from "./services/api";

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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between bg-white p-4 border-b">
        <h1 className="text-xl font-bold text-emerald-700">
          TailorCall
        </h1>

        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="p-2 rounded-lg hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r p-5 flex flex-col transform transition-transform duration-300 ${mobileMenu
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
            }`}
        >
          <div className="hidden lg:block mb-10">
            <h1 className="text-2xl font-bold text-emerald-700">
              TailorCall
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Smart Calling Assistant
            </p>
          </div>

          <div className="lg:hidden flex justify-between items-center mb-8">
            <h1 className="text-xl font-bold text-emerald-700">
              TailorCall
            </h1>

            <button onClick={() => setMobileMenu(false)}>
              <X />
            </button>
          </div>

          <p className="text-xs font-semibold text-slate-400 uppercase mb-3">
            Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  onClick={() => changePage(item.name)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${activePage === item.name
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-500 hover:bg-slate-50"
                    }`}
                >
                  <Icon size={19} />
                  {item.name}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto bg-emerald-50 rounded-xl p-4">
            <p className="font-semibold text-emerald-800 text-sm">
              TailorCall Assistant
            </p>
            <p className="text-xs text-emerald-700 mt-1">
              Your smart business calling system.
            </p>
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
          <header className="hidden lg:flex bg-white border-b px-8 py-4 items-center justify-between">
            <div>
              <h2 className="font-semibold text-lg">{activePage}</h2>
              <p className="text-xs text-slate-400">
                Manage your tailoring business
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button className="p-2 rounded-full hover:bg-slate-100">
                <Bell size={20} />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center font-bold text-emerald-700">
                  H
                </div>

                <div>
                  <p className="text-sm font-semibold">Hansaben</p>
                  <p className="text-xs text-slate-400">Owner</p>
                </div>
              </div>
            </div>
          </header>

          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">

            {/* Welcome Section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold">
                  Hello, Hansaben 👋
                </h2>

                <p className="text-slate-500 mt-2 text-sm">
                  Welcome to your TailorCall dashboard.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={fetchCustomers}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 bg-white border px-4 py-3 rounded-xl text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>

                <Link
                  to="/add-customer"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
                >
                  <Plus size={18} />
                  Add Customer
                </Link>
              </div>
            </div>

            {/* Dashboard */}
            {activePage === "Dashboard" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">

                  <StatCard
                    title="Total Customers"
                    value={totalCustomers}
                    icon={<Users />}
                    color="blue"
                  />

                  <StatCard
                    title="Ready Clothes"
                    value={readyCustomers}
                    icon={<CheckCircle />}
                    color="green"
                  />

                  <StatCard
                    title="Pending Orders"
                    value={pendingCustomers}
                    icon={<Clock />}
                    color="orange"
                  />

                  <StatCard
                    title="Total Amount"
                    value={`₹${totalAmount.toLocaleString("en-IN")}`}
                    icon={<IndianRupee />}
                    color="purple"
                  />

                </div>

                {/* Calling Banner */}
                <div className="bg-emerald-700 rounded-2xl p-6 sm:p-8 text-white mb-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold">
                        Ready to notify customers?
                      </h2>

                      <p className="text-emerald-100 text-sm mt-2">
                        Start your automated Gujarati voice calling process.
                      </p>
                    </div>

                    <button
                      onClick={() => changePage("Calling")}
                      className="bg-white text-emerald-800 px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
                    >
                      <Phone size={18} />
                      Start Calling
                    </button>
                  </div>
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
                <div className="bg-white border rounded-2xl p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold">
                        Automated Calling
                      </h2>
                      <p className="text-sm text-slate-500 mt-2">
                        Manage your customer calling queue.
                      </p>
                    </div>

                    <div className="bg-emerald-50 text-emerald-700 px-4 py-3 rounded-xl">
                      <p className="text-xs">Selected Customers</p>
                      <p className="text-2xl font-bold">
                        {selectedCustomerData.length}/5
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 bg-amber-50 text-amber-800 rounded-xl p-4 text-sm">
                    <AlertCircle size={18} className="inline mr-2" />
                    Actual phone calling is not connected yet.
                    This step only creates your calling queue.
                  </div>
                </div>

                {/* Selected Customers */}
                <div className="bg-white border rounded-2xl p-6">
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
                      <Users size={35} className="mx-auto text-slate-300 mb-3" />
                      <p className="font-semibold">No customers selected</p>
                      <p className="text-sm text-slate-400 mt-1">
                        Go to Customers and select customers first.
                      </p>
                      <button
                        onClick={() => changePage("Customers")}
                        className="mt-4 bg-emerald-700 text-white px-5 py-2 rounded-xl"
                      >
                        Select Customers
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedCustomerData.map((customer, index) => (
                        <div
                          key={customer._id}
                          className="border rounded-xl p-4 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                              {index + 1}
                            </div>

                            <div>
                              <p className="font-semibold">
                                {customer.name}
                              </p>
                              <p className="text-sm text-slate-500">
                                {customer.phone}
                              </p>
                              <p className="text-xs text-slate-400 mt-1">
                                {customer.clothesDetails}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="font-bold">
                              ₹{Number(customer.totalAmount).toLocaleString("en-IN")}
                            </p>
                            <span className={`text-xs ${customer.status === "Ready"
                              ? "text-emerald-600"
                              : "text-orange-600"
                              }`}>
                              {customer.status}
                            </span>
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
                    className="mt-6 w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl py-3 font-semibold flex items-center justify-center gap-2"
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
                {queue && (
                  <div className="bg-white border rounded-2xl p-6">

                    {/* Queue Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold">
                          Calling Queue
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          Queue ID: {queue._id}
                        </p>
                      </div>

                      <span className={`px-4 py-2 rounded-full text-xs font-bold uppercase w-fit ${queue.status === "running"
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">

                      {queue.status === "pending" && (
                        <button
                          onClick={handleStartQueue}
                          className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl py-3 font-semibold"
                        >
                          Start Queue
                        </button>
                      )}

                      {queue.status === "running" && (
                        <button
                          onClick={handlePauseQueue}
                          className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl py-3 font-semibold"
                        >
                          Pause Queue
                        </button>
                      )}

                      {queue.status === "paused" && (
                        <button
                          onClick={handleResumeQueue}
                          className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl py-3 font-semibold"
                        >
                          Resume Queue
                        </button>
                      )}

                      {["pending", "running", "paused"].includes(queue.status) && (
                        <button
                          onClick={handleStopQueue}
                          className="bg-red-600 hover:bg-red-700 text-white rounded-xl py-3 font-semibold"
                        >
                          Stop Queue
                        </button>
                      )}

                    </div>

                    {/* Customer List */}
                    <div className="mt-6">
                      <h4 className="font-semibold mb-4">
                        Queue Customers
                      </h4>

                      <div className="space-y-3">
                        {queue.calls?.map((call, index) => (
                          <div
                            key={call._id || index}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border rounded-xl p-4"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                                {index + 1}
                              </div>

                              <div>
                                <p className="font-semibold">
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

                              <span className={`text-xs px-3 py-1 rounded-full font-semibold ${call.status === "completed"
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
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Important Notice */}
                    <div className="mt-6 bg-amber-50 text-amber-800 rounded-xl p-4 text-sm">
                      <AlertCircle size={18} className="inline mr-2" />
                      Queue controls currently update database status only.
                      Actual phone calls are not connected yet.
                    </div>

                  </div>
                )}

              </div>
            )}


            {/* Settings */}
            {activePage === "Settings" && (
              <div className="bg-white border rounded-2xl p-6">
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
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t shadow-lg p-4 sm:hidden">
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

// Statistics Card
function StatCard({ title, value, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>

        <div className={`p-3 rounded-xl ${colors[color]}`}>
          {icon}
        </div>
      </div>

      <h3 className="text-2xl font-bold mt-4">{value}</h3>
    </div>
  );
}

// Customer Table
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

  return (
    <section className="bg-white border border-slate-100 rounded-2xl overflow-hidden">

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
                className="border rounded-xl pl-9 pr-3 py-2 text-sm w-full sm:w-52 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

          {onRefresh && (
            <button
              onClick={onRefresh}
              className="border rounded-xl px-3 py-2 text-sm hover:bg-slate-50"
            >
              Refresh
            </button>
          )}

          {onViewAll && (
            <button
              onClick={onViewAll}
              className="text-emerald-700 text-sm font-semibold px-3 py-2"
            >
              View All
            </button>
          )}
        </div>
      </div>

      {/* Selection Summary */}
      {selectedCustomers.length > 0 && (
        <div className="mx-4 sm:mx-6 mb-4 p-3 rounded-xl bg-emerald-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
            className="text-sm text-emerald-700 font-semibold text-left sm:text-right"
          >
            Clear visible selection
          </button>
        </div>
      )}

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[900px]">

          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 sm:px-6 py-4">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => onSelectAll(customers)}
                  aria-label="Select all visible customers"
                  className="w-5 h-5 accent-emerald-600 cursor-pointer"
                />
              </th>

              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Phone</th>
              <th className="px-6 py-4">Clothes Details</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">

            {loading && (
              <tr>
                <td colSpan="7" className="text-center py-10 text-slate-500">
                  Loading customers...
                </td>
              </tr>
            )}

            {!loading && error && (
              <tr>
                <td colSpan="7" className="text-center py-10 text-red-500">
                  {error}
                </td>
              </tr>
            )}

            {!loading && !error && customers.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center py-10 text-slate-400">
                  <Shirt className="mx-auto mb-2" size={28} />
                  No customers found.
                </td>
              </tr>
            )}

            {!loading &&
              !error &&
              customers.map((customer) => (
                <tr
                  key={customer._id}
                  className={`hover:bg-slate-50 ${selectedCustomers.includes(customer._id)
                    ? "bg-emerald-50/50"
                    : ""
                    }`}
                >

                  {/* Individual Checkbox */}
                  <td className="px-4 sm:px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedCustomers.includes(customer._id)}
                      onChange={() => onSelectCustomer(customer._id)}
                      aria-label={`Select ${customer.name}`}
                      className="w-5 h-5 accent-emerald-600 cursor-pointer"
                    />
                  </td>

                  <td className="px-6 py-4 font-semibold">
                    {customer.name}
                  </td>

                  <td className="px-6 py-4 text-slate-500">
                    {customer.phone}
                  </td>

                  <td className="px-6 py-4 text-slate-500">
                    {customer.clothesDetails}
                  </td>

                  <td className="px-6 py-4 font-semibold">
                    ₹{Number(customer.totalAmount).toLocaleString("en-IN")}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${customer.status === "Ready"
                        ? "bg-emerald-50 text-emerald-700"
                        : customer.status === "Collected"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-orange-50 text-orange-700"
                        }`}
                    >
                      {customer.status}
                    </span>
                  </td>

                  {/* Edit and Delete */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">

                      <Link
                        to={`/edit-customer/${customer._id}`}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-sm font-medium"
                      >
                        <Pencil size={15} />
                        Edit
                      </Link>

                      <button
                        onClick={() =>
                          onDelete(customer._id, customer.name)
                        }
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium"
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

      {/* Mobile Table Hint */}
      <p className="sm:hidden text-xs text-slate-400 px-4 py-3 border-t">
        Swipe horizontally to see all customer details.
      </p>
    </section>
  );
}

export default App;
