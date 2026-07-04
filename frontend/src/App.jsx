import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import { jsPDF } from "jspdf";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import "./App.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API = "http://localhost:5000/api";

const emptyProduct = {
  name: "",
  sku: "",
  quantity: 0,
  price: 0,
  categoryId: "",
  supplierId: "",
};

const emptySupplier = {
  name: "",
  email: "",
  phone: "",
  address: "",
};

const emptyCategory = {
  name: "",
  description: "",
};

const getProductStatus = (quantity) => {
  const qty = Number(quantity);
  if (qty === 0) return "Out of Stock";
  if (qty <= 10) return "Low Stock";
  return "In Stock";
};

const getStatusClass = (quantity) => {
  const qty = Number(quantity);
  if (qty === 0) return "status-out";
  if (qty <= 10) return "status-low";
  return "status-in";
};

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });

  const [page, setPage] = useState("dashboard");
  const [message, setMessage] = useState("");

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [productForm, setProductForm] = useState(emptyProduct);
  const [supplierForm, setSupplierForm] = useState(emptySupplier);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);

  const [editProductId, setEditProductId] = useState(null);
  const [editSupplierId, setEditSupplierId] = useState(null);
  const [editCategoryId, setEditCategoryId] = useState(null);

  const [search, setSearch] = useState("");
  const [searchTrigger, setSearchTrigger] = useState("");

  const [sellForm, setSellForm] = useState({ productId: "", quantity: 1 });
  const [cart, setCart] = useState([]);

  const api = useMemo(() => {
    const client = axios.create({ baseURL: API });
    client.interceptors.request.use((config) => {
      const savedToken = localStorage.getItem("token");
      if (savedToken) {
        config.headers.Authorization = `Bearer ${savedToken}`;
      }
      return config;
    });
    return client;
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken("");
    setUser(null);
    setProducts([]);
    setCategories([]);
    setSuppliers([]);
    setCart([]);
    setMessage("Logged out successfully.");
  };

  const handleAuth = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      if (isRegister) {
        await axios.post(`${API}/auth/register`, authForm);
        setMessage("Registration successful! Please login now.");
        setIsRegister(false);
        setAuthForm({ name: "", email: authForm.email, password: "" });
        return;
      }

      const response = await axios.post(`${API}/auth/login`, {
        email: authForm.email,
        password: authForm.password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      setToken(response.data.token);
      setUser(response.data.user);
      setAuthForm({ name: "", email: "", password: "" });
      setMessage(`Welcome, ${response.data.user.name}!`);
    } catch (error) {
      setMessage(error.response?.data?.message || "Authentication failed.");
    }
  };

  const loadData = async () => {
    if (!token) return;

    try {
      const [p, c, s] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
        api.get("/suppliers"),
      ]);
      setProducts(p.data || []);
      setCategories(c.data || []);
      setSuppliers(s.data || []);
    } catch (error) {
      if (error.response?.status === 401) {
        logout();
        setMessage("Session expired. Please login again.");
        return;
      }
      setMessage(error.response?.data?.message || "Failed to load data.");
    }
  };

  useEffect(() => {
    if (token) {
      loadData();
    }
  }, [token]);

  /* ================= PRODUCT ================= */
  const saveProduct = async () => {
    try {
      const payload = {
        name: productForm.name,
        sku: productForm.sku,
        quantity: Number(productForm.quantity),
        price: Number(productForm.price),
        categoryId: productForm.categoryId ? Number(productForm.categoryId) : null,
        supplierId: productForm.supplierId ? Number(productForm.supplierId) : null,
      };

      if (editProductId) {
        await api.put(`/products/${editProductId}`, payload);
        setMessage("Product updated successfully.");
      } else {
        await api.post("/products", payload);
        setMessage("Product added successfully.");
      }

      setProductForm(emptyProduct);
      setEditProductId(null);
      loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to save product.");
    }
  };

  const editProduct = (product) => {
    setProductForm({
      name: product.name,
      sku: product.sku,
      quantity: product.quantity,
      price: product.price,
      categoryId: product.category_id || product.categoryId || "",
      supplierId: product.supplier_id || product.supplierId || "",
    });
    setEditProductId(product.id);
    setMessage("");
  };

  const deleteProduct = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      setMessage("Product deleted successfully.");
      loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete product.");
    }
  };

  const cancelProductEdit = () => {
    setProductForm(emptyProduct);
    setEditProductId(null);
  };

  /* ================= SUPPLIER ================= */
  const saveSupplier = async () => {
    try {
      if (editSupplierId) {
        await api.put(`/suppliers/${editSupplierId}`, supplierForm);
        setMessage("Supplier updated successfully.");
      } else {
        await api.post("/suppliers", supplierForm);
        setMessage("Supplier added successfully.");
      }
      setSupplierForm(emptySupplier);
      setEditSupplierId(null);
      loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to save supplier.");
    }
  };

  const editSupplier = (supplier) => {
    setSupplierForm({
      name: supplier.name,
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
    });
    setEditSupplierId(supplier.id);
    setMessage("");
  };

  const deleteSupplier = async (id) => {
    try {
      await api.delete(`/suppliers/${id}`);
      setMessage("Supplier deleted successfully.");
      loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete supplier.");
    }
  };

  const cancelSupplierEdit = () => {
    setSupplierForm(emptySupplier);
    setEditSupplierId(null);
  };

  /* ================= CATEGORY ================= */
  const saveCategory = async () => {
    try {
      if (editCategoryId) {
        await api.put(`/categories/${editCategoryId}`, categoryForm);
        setMessage("Category updated successfully.");
      } else {
        await api.post("/categories", categoryForm);
        setMessage("Category added successfully.");
      }
      setCategoryForm(emptyCategory);
      setEditCategoryId(null);
      loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to save category.");
    }
  };

  const editCategory = (category) => {
    setCategoryForm({
      name: category.name,
      description: category.description || "",
    });
    setEditCategoryId(category.id);
    setMessage("");
  };

  const deleteCategory = async (id) => {
    try {
      await api.delete(`/categories/${id}`);
      setMessage("Category deleted successfully.");
      loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete category.");
    }
  };

  const cancelCategoryEdit = () => {
    setCategoryForm(emptyCategory);
    setEditCategoryId(null);
  };

  /* ================= SELLING ================= */
  const addToCart = () => {
    const product = products.find((item) => item.id === Number(sellForm.productId));
    if (!product) {
      setMessage("Please select a product.");
      return;
    }

    const qty = Number(sellForm.quantity);
    if (!qty || qty <= 0) {
      setMessage("Enter a valid quantity.");
      return;
    }

    if (qty > product.quantity) {
      setMessage(`Not enough stock. Available: ${product.quantity}`);
      return;
    }

    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      const newQty = existing.quantity + qty;
      if (newQty > product.quantity) {
        setMessage(`Not enough stock. Available: ${product.quantity}`);
        return;
      }
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: newQty, total: newQty * Number(product.price) }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price),
          quantity: qty,
          total: qty * Number(product.price),
        },
      ]);
    }

    setSellForm({ productId: "", quantity: 1 });
    setMessage("Product added to bill.");
  };

  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const generateBillPDF = (items, grandTotal) => {
    const doc = new jsPDF();
    const date = new Date().toLocaleString();

    doc.setFontSize(18);
    doc.text("INVENTORY SALE BILL", 70, 15);
    doc.setFontSize(11);
    doc.text(`Date: ${date}`, 14, 28);
    doc.text("----------------------------------------", 14, 34);

    let y = 44;
    doc.text("Product", 14, y);
    doc.text("Qty", 100, y);
    doc.text("Price", 130, y);
    doc.text("Total", 160, y);
    y += 8;

    items.forEach((item) => {
      doc.text(String(item.name).slice(0, 30), 14, y);
      doc.text(String(item.quantity), 100, y);
      doc.text(item.price.toFixed(2), 130, y);
      doc.text(item.total.toFixed(2), 160, y);
      y += 8;
    });

    doc.text("----------------------------------------", 14, y + 2);
    doc.setFontSize(13);
    doc.text(`Grand Total: Rs. ${grandTotal.toFixed(2)}`, 14, y + 14);
    doc.save(`bill_${Date.now()}.pdf`);
  };

  const completeSale = async () => {
    if (cart.length === 0) {
      setMessage("Add products to bill first.");
      return;
    }

    try {
      for (const item of cart) {
        await api.post("/products/sell", {
          id: item.id,
          sellQty: item.quantity,
        });
      }

      const grandTotal = cart.reduce((sum, item) => sum + item.total, 0);
      generateBillPDF(cart, grandTotal);
      setCart([]);
      setMessage("Sale completed and bill downloaded.");
      loadData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Sale failed.");
    }
  };

  /* ================= SEARCH & CHARTS ================= */
  const handleSearch = () => {
    setSearchTrigger(search.trim());
    setMessage("");
  };

  const showAllProducts = () => {
    setSearch("");
    setSearchTrigger("");
    setMessage("");
  };

  const filteredProducts =
    searchTrigger === ""
      ? products
      : products.filter((product) =>
          product.name.toLowerCase().includes(searchTrigger.toLowerCase())
        );

  const inStockCount = products.filter((p) => Number(p.quantity) > 10).length;
  const lowStockCount = products.filter(
    (p) => Number(p.quantity) > 0 && Number(p.quantity) <= 10
  ).length;
  const outStockCount = products.filter((p) => Number(p.quantity) === 0).length;

  const statusChartData = {
    labels: ["In Stock", "Low Stock", "Out of Stock"],
    datasets: [
      {
        label: "Product Status Count",
        data: [inStockCount, lowStockCount, outStockCount],
        backgroundColor: ["#22c55e", "#f59e0b", "#ef4444"],
      },
    ],
  };

  const productStockChartData = {
    labels: products.map((p) => p.name),
    datasets: [
      {
        label: "Stock Quantity",
        data: products.map((p) => p.quantity),
        backgroundColor: products.map((p) => {
          const qty = Number(p.quantity);
          if (qty === 0) return "#ef4444";
          if (qty <= 10) return "#f59e0b";
          return "#22c55e";
        }),
      },
    ],
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.total, 0);

  const getCategoryName = (product) =>
    product.categoryName || product.category_name || "-";

  const getSupplierName = (product) =>
    product.supplierName || product.supplier_name || "-";

  if (!token) {
  return (
      <div className="app auth-page">
        <div className="auth-box">
          <h2>Inventory Management System</h2>
          <p className="auth-subtitle">
            {isRegister ? "Create a new account" : "Login to continue"}
          </p>

          <form className="auth-form" onSubmit={handleAuth}>
            {isRegister && (
              <input
                type="text"
                placeholder="Full Name"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                required
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              required
            />
            <button type="submit">{isRegister ? "Register" : "Login"}</button>
          </form>

          <button
            type="button"
            className="text-link"
            onClick={() => {
              setIsRegister((value) => !value);
              setMessage("");
            }}
          >
            {isRegister ? "Already have an account? Login" : "New user? Register here"}
          </button>

          {message && <div className="alert info">{message}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="topbar">
        <div>
          <h2>Inventory Management System</h2>
          {user && <p className="user-name">Hello, {user.name}</p>}
        </div>
        <div className="nav">
          <button className={page === "dashboard" ? "active" : ""} onClick={() => setPage("dashboard")}>
            Dashboard
          </button>
          <button className={page === "products" ? "active" : ""} onClick={() => setPage("products")}>
            Products
          </button>
          <button className={page === "suppliers" ? "active" : ""} onClick={() => setPage("suppliers")}>
            Suppliers
          </button>
          <button className={page === "categories" ? "active" : ""} onClick={() => setPage("categories")}>
            Categories
          </button>
          <button className={page === "selling" ? "active" : ""} onClick={() => setPage("selling")}>
            Selling
          </button>
          <button className="logout-btn" onClick={logout}>
            Logout
        </button>
        </div>
      </div>

      {message && <div className="alert info">{message}</div>}

      {/* ================= DASHBOARD ================= */}
      {page === "dashboard" && (
        <>
          <div className="grid">
            <div className="card">Total Products: {products.length}</div>
            <div className="card">Total Categories: {categories.length}</div>
            <div className="card">Total Suppliers: {suppliers.length}</div>
            <div className="card">
              Stock Value: Rs.{" "}
              {products
                .reduce((sum, p) => sum + Number(p.quantity) * Number(p.price), 0)
                .toFixed(2)}
            </div>
          </div>

          <div className="chartBox">
            <h3>Product Status Overview (Bar Graph)</h3>
            <Bar
              data={statusChartData}
              options={{
                responsive: true,
                plugins: { legend: { display: false } },
              }}
            />
          </div>

          {products.length > 0 && (
            <div className="chartBox">
              <h3>Each Product Stock Level</h3>
              <Bar
                data={productStockChartData}
                options={{
                  responsive: true,
                  plugins: { legend: { display: false } },
                }}
              />
            </div>
          )}
        </>
      )}

      {/* ================= PRODUCTS ================= */}
      {page === "products" && (
        <div className="section">
          <div className="searchBox">
            <input
              placeholder="Search by product name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <button onClick={handleSearch}>Search</button>
            <button className="secondary" onClick={showAllProducts}>
              Show All
            </button>
          </div>

          <div className="row">
            <div className="box">
              <h3>{editProductId ? "Edit Product" : "Add Product"}</h3>

              <input
                placeholder="Product Name"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              />
              <input
                placeholder="SKU"
                value={productForm.sku}
                onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
              />

              <select
                value={productForm.categoryId}
                onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
              >
                <option value="">Select Category from Database</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={productForm.supplierId}
                onChange={(e) => setProductForm({ ...productForm, supplierId: e.target.value })}
              >
                <option value="">Select Supplier from Database</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="0"
                placeholder="Quantity"
                value={productForm.quantity}
                onChange={(e) => setProductForm({ ...productForm, quantity: e.target.value })}
              />
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Price"
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
              />

              <div className="btn-row">
                <button onClick={saveProduct}>{editProductId ? "Update" : "Save"}</button>
                {editProductId && (
                  <button className="secondary" onClick={cancelProductEdit}>
                    Cancel
                  </button>
                )}
              </div>
            </div>

            <div className="box table-box">
              <h3>All Products ({filteredProducts.length})</h3>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>SKU</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Category</th>
                    <th>Supplier</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id}>
                      <td>{product.id}</td>
                      <td>{product.name}</td>
                      <td>{product.sku}</td>
                      <td>{product.quantity}</td>
                      <td>{Number(product.price).toFixed(2)}</td>
                      <td>{getCategoryName(product)}</td>
                      <td>{getSupplierName(product)}</td>
                      <td>
                        <span className={`status-badge ${getStatusClass(product.quantity)}`}>
                          {getProductStatus(product.quantity)}
                        </span>
                      </td>
                      <td className="actions">
                        <button onClick={() => editProduct(product)}>Edit</button>
                        <button className="danger" onClick={() => deleteProduct(product.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan="9" className="empty">
                        No products found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= SUPPLIERS ================= */}
      {page === "suppliers" && (
        <div className="section">
          <div className="row">
            <div className="box">
              <h3>{editSupplierId ? "Edit Supplier" : "Add Supplier"}</h3>
              <input
                placeholder="Supplier Name"
                value={supplierForm.name}
                onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
              />
              <input
                placeholder="Email"
                value={supplierForm.email}
                onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })}
              />
              <input
                placeholder="Phone"
                value={supplierForm.phone}
                onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })}
              />
              <input
                placeholder="Address"
                value={supplierForm.address}
                onChange={(e) => setSupplierForm({ ...supplierForm, address: e.target.value })}
              />
              <div className="btn-row">
                <button onClick={saveSupplier}>{editSupplierId ? "Update" : "Save"}</button>
                {editSupplierId && (
                  <button className="secondary" onClick={cancelSupplierEdit}>
                    Cancel
                  </button>
                )}
              </div>
            </div>

            <div className="box table-box">
              <h3>All Suppliers ({suppliers.length})</h3>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((supplier) => (
                    <tr key={supplier.id}>
                      <td>{supplier.id}</td>
                      <td>{supplier.name}</td>
                      <td>{supplier.email || "-"}</td>
                      <td>{supplier.phone || "-"}</td>
                      <td>{supplier.address || "-"}</td>
                      <td className="actions">
                        <button onClick={() => editSupplier(supplier)}>Edit</button>
                        <button className="danger" onClick={() => deleteSupplier(supplier.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {suppliers.length === 0 && (
                    <tr>
                      <td colSpan="6" className="empty">
                        No suppliers found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= CATEGORIES ================= */}
      {page === "categories" && (
        <div className="section">
          <div className="row">
            <div className="box">
              <h3>{editCategoryId ? "Edit Category" : "Add Category"}</h3>
              <input
                placeholder="Category Name"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
              />
              <input
                placeholder="Description"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
              />
              <div className="btn-row">
                <button onClick={saveCategory}>{editCategoryId ? "Update" : "Save"}</button>
                {editCategoryId && (
                  <button className="secondary" onClick={cancelCategoryEdit}>
                    Cancel
                  </button>
                )}
              </div>
            </div>

            <div className="box table-box">
              <h3>All Categories ({categories.length})</h3>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id}>
                      <td>{category.id}</td>
                      <td>{category.name}</td>
                      <td>{category.description || "-"}</td>
                      <td className="actions">
                        <button onClick={() => editCategory(category)}>Edit</button>
                        <button className="danger" onClick={() => deleteCategory(category.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {categories.length === 0 && (
                    <tr>
                      <td colSpan="4" className="empty">
                        No categories found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= SELLING ================= */}
      {page === "selling" && (
        <div className="section">
          <div className="row">
            <div className="box">
              <h3>Create Bill / Sell Products</h3>

              <select
                value={sellForm.productId}
                onChange={(e) => setSellForm({ ...sellForm, productId: e.target.value })}
              >
                <option value="">Select Product</option>
                {products
                  .filter((p) => Number(p.quantity) > 0)
                  .map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} (Stock: {product.quantity}) - Rs. {Number(product.price).toFixed(2)}
                    </option>
                  ))}
              </select>

              <input
                type="number"
                min="1"
                placeholder="Quantity"
                value={sellForm.quantity}
                onChange={(e) => setSellForm({ ...sellForm, quantity: e.target.value })}
              />

              <div className="btn-row">
                <button onClick={addToCart}>Add to Bill</button>
                <button className="success" onClick={completeSale}>
                  Complete Sale & Download Bill
                </button>
              </div>
            </div>

            <div className="box table-box">
              <h3>Current Bill</h3>
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.quantity}</td>
                      <td>{item.price.toFixed(2)}</td>
                      <td>{item.total.toFixed(2)}</td>
                      <td>
                        <button className="danger" onClick={() => removeFromCart(item.id)}>
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                  {cart.length === 0 && (
                    <tr>
                      <td colSpan="5" className="empty">
                        No items in bill. Add products to sell.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <div className="bill-total">
                <strong>Grand Total: Rs. {cartTotal.toFixed(2)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
