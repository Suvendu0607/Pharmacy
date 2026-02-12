const { useState, useEffect } = React;

const API_BASE = '/api';

function App() {
    const [activeTab, setActiveTab] = useState('medicines');
    const [medicines, setMedicines] = useState([]);
    const [sales, setSales] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showSaleModal, setShowSaleModal] = useState(false);
    const [selectedMedicine, setSelectedMedicine] = useState(null);

    useEffect(() => {
        loadMedicines();
        loadSales();
    }, []);

    const loadMedicines = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE}/medicines`);
            const data = await response.json();
            setMedicines(data);
        } catch (error) {
            console.error('Error loading medicines:', error);
            alert('Failed to load medicines');
        } finally {
            setLoading(false);
        }
    };

    const loadSales = async () => {
        try {
            const response = await fetch(`${API_BASE}/sales`);
            const data = await response.json();
            setSales(data);
        } catch (error) {
            console.error('Error loading sales:', error);
        }
    };

    const searchMedicines = async (term) => {
        try {
            setLoading(true);
            const url = term 
                ? `${API_BASE}/medicines?search=${encodeURIComponent(term)}`
                : `${API_BASE}/medicines`;
            const response = await fetch(url);
            const data = await response.json();
            setMedicines(data);
        } catch (error) {
            console.error('Error searching medicines:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        const term = e.target.value;
        setSearchTerm(term);
        searchMedicines(term);
    };

    const getRowClassName = (medicine) => {
        if (medicine.colorIndicator === 'red' && medicine.quantity < 10) {
            return 'both-warning';
        }
        if (medicine.colorIndicator === 'red') {
            return 'expired';
        }
        if (medicine.colorIndicator === 'yellow') {
            return 'low-stock';
        }
        return '';
    };

    return (
        <div className="container">
            <div className="header">
                <h1>🏥 ABC Pharmacy</h1>
                <p>Medicine Inventory Management System</p>
            </div>

            <div className="tabs">
                <button
                    className={`tab ${activeTab === 'medicines' ? 'active' : ''}`}
                    onClick={() => setActiveTab('medicines')}
                >
                    📋 Medicines List
                </button>
                <button
                    className={`tab ${activeTab === 'add' ? 'active' : ''}`}
                    onClick={() => setActiveTab('add')}
                >
                    ➕ Add Medicine
                </button>
                <button
                    className={`tab ${activeTab === 'sales' ? 'active' : ''}`}
                    onClick={() => setActiveTab('sales')}
                >
                    💰 Sales Records
                </button>
            </div>

            <div className="content">
                {activeTab === 'medicines' && (
                    <MedicinesTab
                        medicines={medicines}
                        searchTerm={searchTerm}
                        handleSearch={handleSearch}
                        getRowClassName={getRowClassName}
                        loading={loading}
                        setShowSaleModal={setShowSaleModal}
                        setSelectedMedicine={setSelectedMedicine}
                    />
                )}

                {activeTab === 'add' && (
                    <AddMedicineTab
                        onMedicineAdded={() => {
                            loadMedicines();
                            setActiveTab('medicines');
                        }}
                    />
                )}

                {activeTab === 'sales' && (
                    <SalesTab sales={sales} />
                )}
            </div>

            {showSaleModal && (
                <SaleModal
                    medicine={selectedMedicine}
                    onClose={() => {
                        setShowSaleModal(false);
                        setSelectedMedicine(null);
                    }}
                    onSaleRecorded={() => {
                        loadMedicines();
                        loadSales();
                        setShowSaleModal(false);
                        setSelectedMedicine(null);
                    }}
                />
            )}
        </div>
    );
}

function MedicinesTab({ medicines, searchTerm, handleSearch, getRowClassName, loading, setShowSaleModal, setSelectedMedicine }) {
    const handleRecordSale = (medicine) => {
        setSelectedMedicine(medicine);
        setShowSaleModal(true);
    };

    return (
        <>
            <div className="search-section">
                <input
                    type="text"
                    className="search-input"
                    placeholder="🔍 Search medicine by name..."
                    value={searchTerm}
                    onChange={handleSearch}
                />
            </div>

            <div className="indicator-legend">
                <div className="legend-item">
                    <div className="legend-color red"></div>
                    <span>Expires in less than 30 days</span>
                </div>
                <div className="legend-item">
                    <div className="legend-color yellow"></div>
                    <span>Quantity less than 10</span>
                </div>
                <div className="legend-item">
                    <div className="legend-color normal"></div>
                    <span>Normal stock</span>
                </div>
            </div>

            {loading ? (
                <div className="loading">Loading medicines</div>
            ) : medicines.length === 0 ? (
                <div className="empty-state">
                    <h2>No medicines found</h2>
                    <p>Try adjusting your search or add new medicines</p>
                </div>
            ) : (
                <table className="medicine-table">
                    <thead>
                        <tr>
                            <th>Medicine Name</th>
                            <th>Brand</th>
                            <th>Expiry Date</th>
                            <th>Days to Expiry</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {medicines.map((medicine) => (
                            <tr key={medicine.id} className={getRowClassName(medicine)}>
                                <td><strong>{medicine.fullName}</strong></td>
                                <td>{medicine.brand}</td>
                                <td>{new Date(medicine.expiryDate).toLocaleDateString()}</td>
                                <td>
                                    {medicine.daysToExpiry < 30 ? (
                                        <span className="badge badge-danger">{medicine.daysToExpiry} days</span>
                                    ) : (
                                        <span className="badge badge-success">{medicine.daysToExpiry} days</span>
                                    )}
                                </td>
                                <td>
                                    {medicine.quantity < 10 ? (
                                        <span className="badge badge-warning">{medicine.quantity}</span>
                                    ) : (
                                        <span>{medicine.quantity}</span>
                                    )}
                                </td>
                                <td>${medicine.price.toFixed(2)}</td>
                                <td>
                                    <button
                                        className="btn btn-success btn-sm"
                                        onClick={() => handleRecordSale(medicine)}
                                    >
                                        Record Sale
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </>
    );
}

function AddMedicineTab({ onMedicineAdded }) {
    const [formData, setFormData] = useState({
        fullName: '',
        notes: '',
        expiryDate: '',
        quantity: '',
        price: '',
        brand: ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API_BASE}/medicines`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fullName: formData.fullName,
                    notes: formData.notes,
                    expiryDate: formData.expiryDate,
                    quantity: parseInt(formData.quantity),
                    price: parseFloat(formData.price),
                    brand: formData.brand
                })
            });

            if (response.ok) {
                alert('Medicine added successfully!');
                setFormData({
                    fullName: '',
                    notes: '',
                    expiryDate: '',
                    quantity: '',
                    price: '',
                    brand: ''
                });
                onMedicineAdded();
            } else {
                alert('Failed to add medicine');
            }
        } catch (error) {
            console.error('Error adding medicine:', error);
            alert('Failed to add medicine');
        }
    };

    return (
        <div className="form-section">
            <h2>Add New Medicine</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Full Name of Medicine *</label>
                    <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Brand *</label>
                        <input
                            type="text"
                            name="brand"
                            value={formData.brand}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Expiry Date *</label>
                        <input
                            type="date"
                            name="expiryDate"
                            value={formData.expiryDate}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>Quantity *</label>
                        <input
                            type="number"
                            name="quantity"
                            value={formData.quantity}
                            onChange={handleChange}
                            min="0"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Price *</label>
                        <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            step="0.01"
                            min="0"
                            required
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label>Notes</label>
                    <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                    />
                </div>

                <button type="submit" className="btn btn-primary">
                    ➕ Add Medicine
                </button>
            </form>
        </div>
    );
}

function SalesTab({ sales }) {
    return (
        <>
            <h2>Sales Records</h2>
            {sales.length === 0 ? (
                <div className="empty-state">
                    <h2>No sales recorded yet</h2>
                    <p>Start recording sales from the Medicines List tab</p>
                </div>
            ) : (
                <div>
                    {sales.map((sale) => (
                        <div key={sale.id} className="sale-record">
                            <h3>{sale.medicineName}</h3>
                            <div className="sale-details">
                                <div className="sale-detail">
                                    <label>Sale Date</label>
                                    <span>{new Date(sale.saleDate).toLocaleString()}</span>
                                </div>
                                <div className="sale-detail">
                                    <label>Quantity Sold</label>
                                    <span>{sale.quantitySold}</span>
                                </div>
                                <div className="sale-detail">
                                    <label>Unit Price</label>
                                    <span>${sale.salePrice.toFixed(2)}</span>
                                </div>
                                <div className="sale-detail">
                                    <label>Total Amount</label>
                                    <span className="badge badge-success">${sale.totalAmount.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}

function SaleModal({ medicine, onClose, onSaleRecorded }) {
    const [quantity, setQuantity] = useState(1);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (quantity > medicine.quantity) {
            alert('Quantity exceeds available stock!');
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/sales`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    medicineId: medicine.id,
                    quantitySold: parseInt(quantity)
                })
            });

            if (response.ok) {
                alert('Sale recorded successfully!');
                onSaleRecorded();
            } else {
                const error = await response.text();
                alert(`Failed to record sale: ${error}`);
            }
        } catch (error) {
            console.error('Error recording sale:', error);
            alert('Failed to record sale');
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <h2>Record Sale</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Medicine</label>
                        <input type="text" value={medicine.fullName} disabled />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Available Stock</label>
                            <input type="text" value={medicine.quantity} disabled />
                        </div>

                        <div className="form-group">
                            <label>Unit Price</label>
                            <input type="text" value={`$${medicine.price.toFixed(2)}`} disabled />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Quantity to Sell *</label>
                        <input
                            type="number"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            min="1"
                            max={medicine.quantity}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Total Amount</label>
                        <input
                            type="text"
                            value={`$${(quantity * medicine.price).toFixed(2)}`}
                            disabled
                        />
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-success">
                            Record Sale
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

ReactDOM.render(<App />, document.getElementById('root'));
