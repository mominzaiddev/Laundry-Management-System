import { useEffect, useState } from 'react';
import './App.css';

const API = 'http://127.0.0.1:5000/api';

const rates = {
  Iron: 15,
  Wash: 100,
  'Dry Clean': 100,
  'Saree Polish': 50,
  'Petrol Wash': 100
};

function App() {
  const [activePage, setActivePage] = useState('Dashboard');

  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);

  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    address: ''
  });

  const [editingId, setEditingId] = useState(null);
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [savingCustomer, setSavingCustomer] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');

  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderSearch, setOrderSearch] = useState('');

  const [orderData, setOrderData] = useState({
    customerId: '',
    items: [
      { cloth: 'Shirt', service: 'Iron', quantity: 1, price: 15 }
    ],
    deliveryType: 'Shop Pickup',
    pickupType: 'Customer Drop-off',
    deliveryDate: ''
  });

  const [paymentInputs, setPaymentInputs] = useState({});
  const [damageInputs, setDamageInputs] = useState({});

  const [loading, setLoading] = useState(false);

  const menuItems = [
    'Dashboard',
    'Customers',
    'Laundry Orders',
    'Payments',
    'Damage & Compensation',
    'Reports'
  ];

  // ==============================
  // DATABASE: LOAD CUSTOMERS
  // ==============================

  const fetchCustomers = async () => {
    try {
      const response = await fetch(`${API}/customers`);

      if (!response.ok) {
        throw new Error('Could not load customers.');
      }

      const data = await response.json();
      setCustomers(data);

    } catch (error) {
      console.error('Customer loading error:', error);
    }
  };

  // ==============================
  // DATABASE: LOAD ORDERS
  // ==============================

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/orders`);

      if (!response.ok) {
        throw new Error('Could not load orders.');
      }

      const data = await response.json();
      setOrders(data);

    } catch (error) {
      console.error('Order loading error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
    fetchOrders();
  }, []);

  // ==============================
  // CUSTOMER MANAGEMENT
  // ==============================

  const saveCustomer = async (e) => {
    e.preventDefault();

    if (savingCustomer) return;

    const name = customerForm.name.trim();

    if (!name) {
      alert('Please enter customer name.');
      return;
    }

    setSavingCustomer(true);

    try {
      const url = editingId
        ? `${API}/customers/${editingId}`
        : `${API}/customers`;

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          phone: customerForm.phone.trim(),
          address: customerForm.address.trim()
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Customer could not be saved.');
      }

      await fetchCustomers();

      setCustomerForm({
        name: '',
        phone: '',
        address: ''
      });

      setEditingId(null);
      setShowCustomerForm(false);

      alert(editingId
        ? 'Customer updated successfully!'
        : 'Customer added successfully!');

    } catch (error) {
      alert('Customer Error: ' + error.message);
    } finally {
      setSavingCustomer(false);
    }
  };

  const editCustomer = (customer) => {
    setCustomerForm({
      name: customer.name || '',
      phone: customer.phone || '',
      address: customer.address || ''
    });

    setEditingId(customer.id);
    setShowCustomerForm(true);
  };

  const deleteCustomer = async (id) => {
    if (!window.confirm('Delete this customer?')) return;

    try {
      const response = await fetch(`${API}/customers/${id}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Could not delete customer.');
      }

      await fetchCustomers();

      alert('Customer deleted successfully!');

    } catch (error) {
      alert(error.message);
    }
  };

  const filteredCustomers = customers.filter(customer =>
    (customer.name || '').toLowerCase().includes(customerSearch.toLowerCase()) ||
    (customer.phone || '').includes(customerSearch)
  );

  // ==============================
  // ORDER MANAGEMENT
  // ==============================

  const calculateTotal = (items) => {
    return items.reduce(
      (sum, item) =>
        sum + Number(item.quantity) * Number(item.price),
      0
    );
  };

  const updateItem = (index, field, value) => {
    setOrderData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i !== index) return item;

        const updated = {
          ...item,
          [field]: value
        };

        if (field === 'service') {
          updated.price = rates[value] || 0;
        }

        return updated;
      })
    }));
  };

  const addItem = () => {
    setOrderData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          cloth: 'Shirt',
          service: 'Iron',
          quantity: 1,
          price: 15
        }
      ]
    }));
  };

  const removeItem = (index) => {
    if (orderData.items.length === 1) {
      alert('At least one clothing item is required.');
      return;
    }

    setOrderData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const saveOrder = async (e) => {
    e.preventDefault();

    const customer = customers.find(
      c => String(c.id) === String(orderData.customerId)
    );

    if (!customer) {
      alert('Please select a customer.');
      return;
    }

    const valid = orderData.items.every(item =>
      item.cloth.trim() &&
      Number(item.quantity) > 0 &&
      Number(item.price) >= 0
    );

    if (!valid) {
      alert('Please check clothing details.');
      return;
    }

    const deliveryCharge =
      orderData.deliveryType === 'Home Delivery' ? 50 : 0;

    const orderNumber =
      'ORD-' + Date.now().toString().slice(-10);

    const orderPayload = {
      orderNumber,
      customerId: Number(customer.id),
      items: orderData.items.map(item => ({
        cloth: item.cloth,
        service: item.service,
        quantity: Number(item.quantity),
        price: Number(item.price)
      })),
      deliveryType: orderData.deliveryType,
      pickupType: orderData.pickupType,
      deliveryCharge,
      deliveryDate: orderData.deliveryDate
    };

    try {
      const response = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderPayload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Order could not be created.');
      }

      await fetchOrders();

      setOrderData({
        customerId: '',
        items: [
          { cloth: 'Shirt', service: 'Iron', quantity: 1, price: 15 }
        ],
        deliveryType: 'Shop Pickup',
        pickupType: 'Customer Drop-off',
        deliveryDate: ''
      });

      setShowOrderForm(false);

      alert('Laundry order created successfully!');

    } catch (error) {
      alert('Order Error: ' + error.message);
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      const response = await fetch(`${API}/orders/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Status update failed.');
      }

      await fetchOrders();

    } catch (error) {
      alert(error.message);
    }
  };

  const deleteOrder = async (id) => {
    if (!window.confirm('Delete this order?')) return;

    try {
      const response = await fetch(`${API}/orders/${id}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Order could not be deleted.');
      }

      await fetchOrders();

      alert('Order deleted successfully!');

    } catch (error) {
      alert(error.message);
    }
  };

  const filteredOrders = orders.filter(order =>
    (order.customerName || '').toLowerCase().includes(orderSearch.toLowerCase()) ||
    (order.orderNumber || '').toLowerCase().includes(orderSearch.toLowerCase())
  );

  // ==============================
  // PAYMENT MANAGEMENT
  // ==============================

  const addPayment = async (order) => {
    const amount = Number(paymentInputs[order.id]?.amount || 0);
    const method = paymentInputs[order.id]?.method || 'Cash';

    const balance = order.total - order.paidAmount;

    if (amount <= 0) {
      alert('Enter a valid payment amount.');
      return;
    }

    if (amount > balance) {
      alert(`Remaining balance is only ₹${balance}.`);
      return;
    }

    try {
      const response = await fetch(`${API}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderId: order.id,
          amount,
          method
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Payment could not be saved.');
      }

      await fetchOrders();

      setPaymentInputs(prev => ({
        ...prev,
        [order.id]: {
          amount: '',
          method: 'Cash'
        }
      }));

      alert('Payment recorded successfully!');

    } catch (error) {
      alert('Payment Error: ' + error.message);
    }
  };

  // ==============================
  // DAMAGE MANAGEMENT
  // ==============================

  const saveDamage = async (order) => {
    const amount = Number(damageInputs[order.id]?.amount || 0);
    const note = damageInputs[order.id]?.note || '';

    if (amount <= 0 || !note.trim()) {
      alert('Enter damage amount and description.');
      return;
    }

    try {
      const response = await fetch(`${API}/damages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderId: order.id,
          amount,
          description: note
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Damage could not be saved.');
      }

      await fetchOrders();

      alert('Damage compensation recorded.');

    } catch (error) {
      alert('Damage Error: ' + error.message);
    }
  };

  // ==============================
  // DASHBOARD CALCULATIONS
  // ==============================

  const totalRevenue = orders.reduce(
    (sum, o) => sum + Number(o.total || 0),
    0
  );

  const totalCollected = orders.reduce(
    (sum, o) => sum + Number(o.paidAmount || 0),
    0
  );

  const totalOutstanding = orders.reduce(
    (sum, o) =>
      sum + Number(o.total || 0) - Number(o.paidAmount || 0),
    0
  );

  const pendingOrders = orders.filter(
    o => o.status === 'Pending'
  ).length;

  const readyOrders = orders.filter(
    o => o.status === 'Ready'
  ).length;

  const totalClothes = orders.reduce(
    (sum, o) =>
      sum + (o.items || []).reduce(
        (s, item) => s + Number(item.quantity || 0),
        0
      ),
    0
  );

  // ==============================
  // MAIN UI
  // ==============================

  return (
    <div className="app-container">

      <aside className="sidebar">
        <div className="logo">
          <span>🧺</span>
          <h2>Ashraf Laundry</h2>
        </div>

        <p className="menu-title">MAIN MENU</p>

        <nav>
          {menuItems.map(item => (
            <button
              key={item}
              className={`menu-item ${activePage === item ? 'active' : ''}`}
              onClick={() => setActivePage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <p>© 2026 Ashraf Power Laundry</p>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <h2>{activePage}</h2>
            <p>Ashraf Power Laundry Management System</p>
          </div>

          <div className="profile">
            <span>👤</span>
            <div>
              <h4>Admin</h4>
              <small>Shop Manager</small>
            </div>
          </div>
        </header>

        {/* DASHBOARD */}

        {activePage === 'Dashboard' && (
          <section className="dashboard">

            <div className="welcome">
              <h1>Welcome to Ashraf Power Laundry!</h1>
              <p>Manage your laundry business efficiently.</p>
            </div>

            <div className="stats-grid">

              <div className="stat-card">
                <span>📦</span>
                <p>Total Orders</p>
                <h2>{orders.length}</h2>
              </div>

              <div className="stat-card">
                <span>⏳</span>
                <p>Pending Orders</p>
                <h2>{pendingOrders}</h2>
              </div>

              <div className="stat-card">
                <span>🧺</span>
                <p>Ready Orders</p>
                <h2>{readyOrders}</h2>
              </div>

              <div className="stat-card">
                <span>💰</span>
                <p>Total Order Value</p>
                <h2>₹{totalRevenue}</h2>
              </div>

              <div className="stat-card">
                <span>💵</span>
                <p>Payment Collected</p>
                <h2>₹{totalCollected}</h2>
              </div>

              <div className="stat-card">
                <span>👕</span>
                <p>Total Clothes</p>
                <h2>{totalClothes}</h2>
              </div>

            </div>

            <div className="content-card">
              <h2>Recent Orders</h2>

              {orders.length === 0 ? (
                <div className="empty-state">
                  <span>🧺</span>
                  <h3>No orders available</h3>
                  <p>Create your first laundry order.</p>
                </div>
              ) : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Amount</th>
                        <th>Paid</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {orders.slice(0, 5).map(o => (
                        <tr key={o.id}>
                          <td>{o.orderNumber}</td>
                          <td>{o.customerName}</td>
                          <td>₹{o.total}</td>
                          <td>₹{o.paidAmount}</td>
                          <td>{o.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </section>
        )}

        {/* CUSTOMERS */}

        {activePage === 'Customers' && (
          <section className="customer-section">

            <div className="customer-header">
              <div>
                <h1>Customer Management</h1>
                <p>Manage customer information.</p>
              </div>

              <button
                className="add-btn"
                onClick={() => {
                  setCustomerForm({
                    name: '',
                    phone: '',
                    address: ''
                  });
                  setEditingId(null);
                  setShowCustomerForm(true);
                }}
              >
                + Add Customer
              </button>
            </div>

            {showCustomerForm && (
              <div className="content-card customer-form">
                <h2>{editingId ? 'Edit Customer' : 'Add Customer'}</h2>

                <form onSubmit={saveCustomer}>

                  <div className="form-group">
                    <label>Name</label>
                    <input
                      type="text"
                      value={customerForm.name}
                      onChange={e => setCustomerForm({
                        ...customerForm,
                        name: e.target.value
                      })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number (Optional)</label>
                    <input
                      type="tel"
                      value={customerForm.phone}
                      onChange={e => setCustomerForm({
                        ...customerForm,
                        phone: e.target.value
                      })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Address (Optional)</label>
                    <textarea
                      value={customerForm.address}
                      onChange={e => setCustomerForm({
                        ...customerForm,
                        address: e.target.value
                      })}
                    />
                  </div>

                  <div className="form-actions">
                    <button
                      type="submit"
                      className="add-btn"
                      disabled={savingCustomer}
                    >
                      {savingCustomer ? 'Saving...' : 'Submit'}
                    </button>

                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={() => {
                        setShowCustomerForm(false);
                        setEditingId(null);
                      }}
                    >
                      Cancel
                    </button>
                  </div>

                </form>
              </div>
            )}

            <div className="content-card">

              <input
                className="search-input"
                placeholder="Search customers..."
                value={customerSearch}
                onChange={e => setCustomerSearch(e.target.value)}
              />

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Address</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCustomers.map(c => (
                      <tr key={c.id}>
                        <td>{c.name}</td>
                        <td>{c.phone || '-'}</td>
                        <td>{c.address || '-'}</td>

                        <td>
                          <button
                            className="edit-btn"
                            onClick={() => editCustomer(c)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => deleteCustomer(c.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredCustomers.length === 0 && (
                      <tr>
                        <td colSpan="4">No customers found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <p className="customer-count">
                Total Customers: {customers.length}
              </p>

            </div>
          </section>
        )}

        {/* LAUNDRY ORDERS */}

        {activePage === 'Laundry Orders' && (
          <section className="customer-section">

            <div className="customer-header">
              <div>
                <h1>Laundry Orders</h1>
                <p>Create and manage laundry orders.</p>
              </div>

              <button
                className="add-btn"
                onClick={() => setShowOrderForm(true)}
              >
                + Create Order
              </button>
            </div>

            {showOrderForm && (
              <div className="content-card customer-form">

                <h2>Create New Order</h2>

                <form onSubmit={saveOrder}>

                  <div className="form-group">
                    <label>Select Customer</label>

                    <select
                      value={orderData.customerId}
                      onChange={e => setOrderData({
                        ...orderData,
                        customerId: e.target.value
                      })}
                      required
                    >
                      <option value="">Choose Customer</option>

                      {customers.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <h3 className="order-items-heading">
                    Clothing Details
                  </h3>

                  {orderData.items.map((item, index) => (
                    <div className="order-item-row" key={index}>

                      <div className="form-group">
                        <label>Cloth</label>

                        <select
                          value={item.cloth}
                          onChange={e =>
                            updateItem(index, 'cloth', e.target.value)
                          }
                        >
                          <option>Shirt</option>
                          <option>Pant</option>
                          <option>Saree</option>
                          <option>Other</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Service</label>

                        <select
                          value={item.service}
                          onChange={e =>
                            updateItem(index, 'service', e.target.value)
                          }
                        >
                          {Object.keys(rates).map(service => (
                            <option key={service}>{service}</option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Quantity</label>

                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={e =>
                            updateItem(index, 'quantity', e.target.value)
                          }
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Rate (₹)</label>

                        <input
                          type="number"
                          min="0"
                          value={item.price}
                          onChange={e =>
                            updateItem(index, 'price', e.target.value)
                          }
                          required
                        />
                      </div>

                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => removeItem(index)}
                      >
                        Remove
                      </button>

                    </div>
                  ))}

                  <button
                    type="button"
                    className="add-item-btn"
                    onClick={addItem}
                  >
                    + Add Clothes
                  </button>

                  <div className="form-group">
                    <label>Pickup Arrangement</label>

                    <select
                      value={orderData.pickupType}
                      onChange={e => setOrderData({
                        ...orderData,
                        pickupType: e.target.value
                      })}
                    >
                      <option>Customer Drop-off</option>
                      <option>Owner Home Pickup</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Delivery Arrangement</label>

                    <select
                      value={orderData.deliveryType}
                      onChange={e => setOrderData({
                        ...orderData,
                        deliveryType: e.target.value
                      })}
                    >
                      <option>Shop Pickup</option>
                      <option>Home Delivery</option>
                    </select>
                  </div>

                  {orderData.deliveryType === 'Home Delivery' && (
                    <p className="customer-count">
                      Additional Home Delivery Charge: ₹50
                    </p>
                  )}

                  <div className="form-group">
                    <label>Expected Delivery Date</label>

                    <input
                      type="date"
                      value={orderData.deliveryDate}
                      onChange={e => setOrderData({
                        ...orderData,
                        deliveryDate: e.target.value
                      })}
                    />
                  </div>

                  <div className="order-total">
                    <span>Grand Total:</span>

                    <strong>
                      ₹{
                        calculateTotal(orderData.items) +
                        (orderData.deliveryType === 'Home Delivery' ? 50 : 0)
                      }
                    </strong>
                  </div>

                  <div className="form-actions">

                    <button type="submit" className="add-btn">
                      Save Order
                    </button>

                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={() => setShowOrderForm(false)}
                    >
                      Cancel
                    </button>

                  </div>

                </form>
              </div>
            )}

            <div className="content-card">

              <input
                className="search-input"
                placeholder="Search order or customer..."
                value={orderSearch}
                onChange={e => setOrderSearch(e.target.value)}
              />

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Clothes</th>
                      <th>Total</th>
                      <th>Delivery</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredOrders.map(o => (
                      <tr key={o.id}>

                        <td>{o.orderNumber}</td>
                        <td>{o.customerName}</td>

                        <td>
                          {(o.items || []).map((item, i) => (
                            <div key={i}>
                              {item.cloth} × {item.quantity} ({item.service})
                            </div>
                          ))}
                        </td>

                        <td>₹{o.total}</td>
                        <td>{o.deliveryType}</td>

                        <td>
                          <select
                            className="status-select"
                            value={o.status}
                            onChange={e =>
                              updateOrderStatus(o.id, e.target.value)
                            }
                          >
                            <option>Pending</option>
                            <option>In Progress</option>
                            <option>Ready</option>
                            <option>Delivered</option>
                          </select>
                        </td>

                        <td>
                          <button
                            className="delete-btn"
                            onClick={() => deleteOrder(o.id)}
                          >
                            Delete
                          </button>
                        </td>

                      </tr>
                    ))}

                    {filteredOrders.length === 0 && (
                      <tr>
                        <td colSpan="7">No orders found.</td>
                      </tr>
                    )}

                  </tbody>
                </table>
              </div>

              <p className="customer-count">
                Total Orders: {orders.length}
              </p>

            </div>
          </section>
        )}

        {/* PAYMENTS */}

        {activePage === 'Payments' && (
          <section className="customer-section">

            <div className="welcome">
              <h1>Payment Management</h1>
              <p>Record full or partial customer payments.</p>
            </div>

            <div className="stats-grid">

              <div className="stat-card">
                <p>Total Order Value</p>
                <h2>₹{totalRevenue}</h2>
              </div>

              <div className="stat-card">
                <p>Payment Collected</p>
                <h2>₹{totalCollected}</h2>
              </div>

              <div className="stat-card">
                <p>Outstanding Balance</p>
                <h2>₹{totalOutstanding}</h2>
              </div>

            </div>

            {orders.map(o => (
              <div className="content-card payment-card" key={o.id}>

                <h3>{o.orderNumber} - {o.customerName}</h3>

                <p>Total Bill: ₹{o.total}</p>
                <p>Paid: ₹{o.paidAmount}</p>
                <p>Remaining: ₹{o.total - o.paidAmount}</p>

                <p>
                  Payment Status: <strong>{o.paymentStatus}</strong>
                </p>

                {o.total > o.paidAmount && (
                  <div className="payment-input-row">

                    <input
                      type="number"
                      min="1"
                      placeholder="Enter payment amount"
                      value={paymentInputs[o.id]?.amount || ''}
                      onChange={e => setPaymentInputs(prev => ({
                        ...prev,
                        [o.id]: {
                          ...prev[o.id],
                          amount: e.target.value
                        }
                      }))}
                    />

                    <select
                      value={paymentInputs[o.id]?.method || 'Cash'}
                      onChange={e => setPaymentInputs(prev => ({
                        ...prev,
                        [o.id]: {
                          ...prev[o.id],
                          method: e.target.value
                        }
                      }))}
                    >
                      <option>Cash</option>
                      <option>UPI</option>
                      <option>Card</option>
                    </select>

                    <button
                      className="add-btn"
                      onClick={() => addPayment(o)}
                    >
                      Add Payment
                    </button>

                  </div>
                )}

                {(o.payments || []).map((p, i) => (
                  <p key={i}>
                    ₹{p.amount} - {p.method} - {p.date}
                  </p>
                ))}

              </div>
            ))}

            {orders.length === 0 && (
              <div className="content-card">
                No orders available for payment.
              </div>
            )}

          </section>
        )}

        {/* DAMAGE & COMPENSATION */}

        {activePage === 'Damage & Compensation' && (
          <section className="customer-section">

            <div className="welcome">
              <h1>Damage & Compensation</h1>
              <p>
                Record damaged clothes and calculate the 50-50 compensation share.
              </p>
            </div>

            {orders.map(o => (
              <div className="content-card payment-card" key={o.id}>

                <h3>{o.orderNumber} - {o.customerName}</h3>

                <p>Damage Amount: ₹{o.damageAmount}</p>
                <p>Owner's 50% Share: ₹{o.ownerShare}</p>
                <p>Customer's 50% Share: ₹{o.customerShare}</p>

                <div className="payment-input-row">

                  <input
                    type="number"
                    min="1"
                    placeholder="Damage amount"
                    value={damageInputs[o.id]?.amount || ''}
                    onChange={e => setDamageInputs(prev => ({
                      ...prev,
                      [o.id]: {
                        ...prev[o.id],
                        amount: e.target.value
                      }
                    }))}
                  />

                  <input
                    placeholder="Damage description"
                    value={damageInputs[o.id]?.note || ''}
                    onChange={e => setDamageInputs(prev => ({
                      ...prev,
                      [o.id]: {
                        ...prev[o.id],
                        note: e.target.value
                      }
                    }))}
                  />

                  <button
                    className="add-btn"
                    onClick={() => saveDamage(o)}
                  >
                    Save Damage
                  </button>

                </div>

                {o.damageNote && (
                  <p>Reason: {o.damageNote}</p>
                )}

              </div>
            ))}

            {orders.length === 0 && (
              <div className="content-card">
                No orders available.
              </div>
            )}

          </section>
        )}

        {/* REPORTS */}

        {activePage === 'Reports' && (
          <section className="customer-section">

            <div className="welcome">
              <h1>Business Reports</h1>
              <p>Overview of laundry business performance.</p>
            </div>

            <div className="stats-grid">

              <div className="stat-card">
                <p>Total Customers</p>
                <h2>{customers.length}</h2>
              </div>

              <div className="stat-card">
                <p>Total Orders</p>
                <h2>{orders.length}</h2>
              </div>

              <div className="stat-card">
                <p>Total Clothes</p>
                <h2>{totalClothes}</h2>
              </div>

              <div className="stat-card">
                <p>Total Order Value</p>
                <h2>₹{totalRevenue}</h2>
              </div>

              <div className="stat-card">
                <p>Collected Payments</p>
                <h2>₹{totalCollected}</h2>
              </div>

              <div className="stat-card">
                <p>Pending Payments</p>
                <h2>₹{totalOutstanding}</h2>
              </div>

            </div>

            <div className="content-card">

              <h2>Order Summary</h2>

              <div className="table-container">
                <table>

                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Paid</th>
                      <th>Balance</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>

                    {orders.map(o => (
                      <tr key={o.id}>
                        <td>{o.orderNumber}</td>
                        <td>{o.customerName}</td>
                        <td>₹{o.total}</td>
                        <td>₹{o.paidAmount}</td>
                        <td>₹{o.total - o.paidAmount}</td>
                        <td>{o.status}</td>
                      </tr>
                    ))}

                    {orders.length === 0 && (
                      <tr>
                        <td colSpan="6">No orders available.</td>
                      </tr>
                    )}

                  </tbody>

                </table>
              </div>

            </div>
          </section>
        )}

      </main>
    </div>
  );
}

export default App;