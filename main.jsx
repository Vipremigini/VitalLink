import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  Activity, 
  Pill, 
  AlertTriangle, 
  LayoutDashboard, 
  Stethoscope, 
  ClipboardList, 
  Truck, 
  TrendingUp, 
  Search,
  CheckCircle,
  Bell,
  MapPin,
  Menu,
  X
} from 'lucide-react';

// --- MOCK DATA & CONSTANTS ---

const INITIAL_INVENTORY = [
  { id: 1, name: 'Paracetamol 500mg', type: 'Tablet', stock: 2500, minLevel: 500, category: 'Fever' },
  { id: 2, name: 'Metformin 500mg', type: 'Tablet', stock: 85, minLevel: 200, category: 'Diabetes' }, // Intentionally low for demo
  { id: 3, name: 'Amoxicillin 250mg', type: 'Capsule', stock: 800, minLevel: 300, category: 'Antibiotic' },
  { id: 4, name: 'Insulin Glargine', type: 'Vial', stock: 12, minLevel: 25, category: 'Diabetes' }, // Low
  { id: 5, name: 'Amlodipine 5mg', type: 'Tablet', stock: 1200, minLevel: 400, category: 'Hypertension' },
  { id: 6, name: 'ORS Packets', type: 'Sachet', stock: 5000, minLevel: 1000, category: 'Dehydration' },
];

const INITIAL_PATIENTS = [
  { id: 'P001', name: 'Ramesh Kumar', age: 45, gender: 'M', abhaId: '91-2234-5566-1212', lastVisit: '2023-10-12' },
  { id: 'P002', name: 'Lakshmi Devi', age: 62, gender: 'F', abhaId: '91-8899-7766-3344', lastVisit: '2023-10-15' },
  { id: 'P003', name: 'Anjali Singh', age: 28, gender: 'F', abhaId: '91-1122-3344-5566', lastVisit: '2023-11-01' },
];

const DISTRICT_CENTERS = [
  { id: 1, name: 'PHC Adyar', status: 'Active', stockLevel: 'Good' },
  { id: 2, name: 'CHC Tambaram', status: 'Active', stockLevel: 'Critical' }, // Matches our low stock simulation
  { id: 3, name: 'General Hospital', status: 'Active', stockLevel: 'Good' },
  { id: 4, name: 'HWC Velachery', status: 'Offline', stockLevel: 'Unknown' },
];

// --- COMPONENTS ---

// 1. Sidebar Component
const Sidebar = ({ role, setRole, activeTab, setActiveTab }) => {
  const menuItems = {
    doctor: [
      { id: 'consult', label: 'Consultation', icon: Stethoscope },
      { id: 'patients', label: 'Patient History', icon: Users },
    ],
    pharmacy: [
      { id: 'dispense', label: 'Dispense Queue', icon: ClipboardList },
      { id: 'inventory', label: 'Stock Management', icon: Pill },
    ],
    admin: [
      { id: 'overview', label: 'District Overview', icon: LayoutDashboard },
      { id: 'analytics', label: 'Analytics & AI', icon: TrendingUp },
      { id: 'supply', label: 'Supply Chain', icon: Truck },
    ]
  };

  return (
    <div className="w-64 bg-slate-900 h-screen text-white flex flex-col fixed left-0 top-0 shadow-xl z-20 transition-all duration-300">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-2 mb-1">
          <Activity className="text-blue-400 h-8 w-8" />
          <h1 className="text-2xl font-bold tracking-tight">Vital<span className="text-blue-400">Link</span></h1>
        </div>
        <p className="text-xs text-slate-400">Integrated Health Supply</p>
      </div>

      <div className="p-4 flex-1">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 ml-2">Menu</p>
        <div className="space-y-2">
          {menuItems[role].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 bg-slate-950 border-t border-slate-800">
        <p className="text-xs text-slate-500 mb-2">Simulate Role:</p>
        <div className="flex gap-2">
          {['doctor', 'pharmacy', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => { setRole(r); setActiveTab(r === 'doctor' ? 'consult' : r === 'pharmacy' ? 'dispense' : 'overview'); }}
              className={`flex-1 py-1 text-xs rounded border capitalize ${
                role === r 
                  ? 'bg-slate-700 text-white border-slate-600' 
                  : 'bg-transparent text-slate-500 border-slate-800 hover:border-slate-600'
              }`}
            >
              {r === 'pharmacy' ? 'Pharm' : r}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// 2. Doctor Interface
const DoctorInterface = ({ activeTab, patients, inventory, setPrescriptions }) => {
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedMeds, setSelectedMeds] = useState([]);
  const [currentMed, setCurrentMed] = useState('');
  const [qty, setQty] = useState(10);
  const [notification, setNotification] = useState(null);

  const handleAddMed = () => {
    if (!currentMed) return;
    const medDetails = inventory.find(m => m.id === parseInt(currentMed));
    setSelectedMeds([...selectedMeds, { ...medDetails, qty: parseInt(qty) }]);
    setCurrentMed('');
    setQty(10);
  };

  const handleSubmit = () => {
    if (!selectedPatient || selectedMeds.length === 0) return;
    
    const patientDetails = patients.find(p => p.id === selectedPatient);
    
    const newPrescription = {
      id: `RX-${Date.now().toString().slice(-4)}`,
      patientId: selectedPatient,
      patientName: patientDetails.name,
      abhaId: patientDetails.abhaId,
      date: new Date().toLocaleDateString(),
      items: selectedMeds,
      status: 'Pending'
    };

    setPrescriptions(prev => [...prev, newPrescription]);
    setSelectedMeds([]);
    setSelectedPatient('');
    setNotification('Prescription sent to Pharmacy!');
    setTimeout(() => setNotification(null), 3000);
  };

  if (activeTab === 'patients') {
    return (
      <div className="p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Patient Records</h2>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-4 text-sm font-semibold text-slate-600">Name</th>
                <th className="p-4 text-sm font-semibold text-slate-600">ABHA ID</th>
                <th className="p-4 text-sm font-semibold text-slate-600">Age/Gender</th>
                <th className="p-4 text-sm font-semibold text-slate-600">Last Visit</th>
                <th className="p-4 text-sm font-semibold text-slate-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients.map(p => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-4 font-medium text-slate-900">{p.name}</td>
                  <td className="p-4 text-slate-500 font-mono text-sm">{p.abhaId}</td>
                  <td className="p-4 text-slate-500">{p.age} / {p.gender}</td>
                  <td className="p-4 text-slate-500">{p.lastVisit}</td>
                  <td className="p-4">
                    <button className="text-blue-600 text-sm font-medium hover:underline">View History</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {notification && (
        <div className="fixed top-6 right-6 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-bounce">
          <CheckCircle size={20} /> {notification}
        </div>
      )}
      
      <h2 className="text-2xl font-bold text-slate-800 mb-2">New Consultation</h2>
      <p className="text-slate-500 mb-8">Create digital prescriptions linked to ABHA ID.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Patient Selection */}
        <div className="md:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
              <Users size={18} /> Select Patient
            </h3>
            <select 
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
            >
              <option value="">-- Choose Patient --</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.abhaId})</option>
              ))}
            </select>
            
            {selectedPatient && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-sm text-blue-800 font-medium">Selected: {patients.find(p => p.id === selectedPatient)?.name}</p>
                <p className="text-xs text-blue-600 mt-1">Age: {patients.find(p => p.id === selectedPatient)?.age}</p>
              </div>
            )}
          </div>
        </div>

        {/* Prescription Pad */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
              <Pill size={18} /> Add Medicine
            </h3>
            
            <div className="flex gap-4 mb-4">
              <select 
                className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                value={currentMed}
                onChange={(e) => setCurrentMed(e.target.value)}
              >
                <option value="">Select Medicine...</option>
                {inventory.map(m => (
                  <option key={m.id} value={m.id}>{m.name} (Stock: {m.stock})</option>
                ))}
              </select>
              <input 
                type="number" 
                className="w-24 p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                min="1"
              />
              <button 
                onClick={handleAddMed}
                className="bg-blue-600 text-white px-6 rounded-lg hover:bg-blue-700 font-medium"
              >
                Add
              </button>
            </div>

            {/* List of added meds */}
            {selectedMeds.length > 0 ? (
              <div className="space-y-2 mb-6">
                {selectedMeds.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 rounded border border-slate-100">
                    <span className="text-slate-700 font-medium">{item.name}</span>
                    <span className="text-slate-500 text-sm">Qty: {item.qty} {item.type}s</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 text-sm bg-slate-50 rounded-lg border border-dashed border-slate-300 mb-6">
                No medicines added yet.
              </div>
            )}

            <button 
              onClick={handleSubmit}
              disabled={!selectedPatient || selectedMeds.length === 0}
              className={`w-full py-4 rounded-lg font-bold text-lg shadow-md transition-all ${
                !selectedPatient || selectedMeds.length === 0 
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                : 'bg-green-600 text-white hover:bg-green-700 hover:shadow-lg'
              }`}
            >
              Issue Prescription
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 3. Pharmacy Interface
const PharmacyInterface = ({ activeTab, prescriptions, setPrescriptions, inventory, setInventory }) => {
  
  const handleDispense = (rxId) => {
    const rx = prescriptions.find(r => r.id === rxId);
    
    // Reduce Stock
    const updatedInventory = inventory.map(item => {
      const rxItem = rx.items.find(i => i.id === item.id);
      if (rxItem) {
        return { ...item, stock: item.stock - rxItem.qty };
      }
      return item;
    });

    setInventory(updatedInventory);

    // Update Prescription Status
    setPrescriptions(prev => prev.map(p => 
      p.id === rxId ? { ...p, status: 'Dispensed' } : p
    ));
  };

  if (activeTab === 'inventory') {
    return (
      <div className="p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Live Inventory Stock</h2>
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-2">
            <Truck size={16} /> Create Indent
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {inventory.map(item => {
            const isLow = item.stock < item.minLevel;
            return (
              <div key={item.id} className={`p-6 rounded-xl border shadow-sm ${isLow ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className={`font-bold text-lg ${isLow ? 'text-red-800' : 'text-slate-800'}`}>{item.name}</h3>
                    <p className="text-sm text-slate-500">{item.category}</p>
                  </div>
                  {isLow && <AlertTriangle className="text-red-500" size={24} />}
                </div>
                
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold">Current Stock</p>
                    <p className={`text-3xl font-bold ${isLow ? 'text-red-600' : 'text-slate-700'}`}>{item.stock}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500 uppercase font-semibold">Min Level</p>
                    <p className="text-sm font-medium text-slate-600">{item.minLevel} {item.unit}</p>
                  </div>
                </div>
                
                {isLow && (
                  <div className="mt-4 pt-3 border-t border-red-200">
                    <p className="text-xs text-red-700 font-medium flex items-center gap-1">
                      <TrendingUp size={14} /> Re-order suggested immediately
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Dispensing Queue</h2>
      
      <div className="space-y-4">
        {prescriptions.filter(p => p.status === 'Pending').length === 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-10 text-center">
             <ClipboardList className="mx-auto text-slate-300 mb-4" size={48} />
             <p className="text-slate-500 text-lg">No pending prescriptions.</p>
             <p className="text-slate-400 text-sm">Switch to Doctor view to create one.</p>
          </div>
        )}

        {prescriptions.filter(p => p.status === 'Pending').map(rx => (
          <div key={rx.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded">{rx.id}</span>
                <span className="text-slate-400 text-sm">{rx.date}</span>
              </div>
              <h3 className="font-bold text-lg text-slate-800">{rx.patientName}</h3>
              <p className="text-sm text-slate-500 font-mono mb-4">ABHA: {rx.abhaId}</p>
              
              <div className="space-y-1">
                {rx.items.map((item, idx) => (
                  <div key={idx} className="text-sm text-slate-700 flex items-center gap-2">
                    <CheckCircle size={14} className="text-green-500" />
                    {item.name} <span className="font-semibold">x {item.qty}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex flex-col justify-center items-end border-l border-slate-100 pl-6 min-w-[200px]">
               <button 
                onClick={() => handleDispense(rx.id)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 w-full mb-2 shadow-md"
               >
                 Dispense Meds
               </button>
               <button className="text-slate-400 text-sm hover:text-slate-600">Print Label</button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Completed Orders</h3>
        <div className="opacity-60">
        {prescriptions.filter(p => p.status === 'Dispensed').map(rx => (
          <div key={rx.id} className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-2 flex justify-between">
            <span className="font-medium text-slate-700">{rx.patientName}</span>
            <span className="text-green-600 font-bold text-sm">Dispensed</span>
          </div>
        ))}
        </div>
      </div>
    </div>
  );
};

// 4. Admin Dashboard
const AdminDashboard = ({ inventory, activeTab }) => {
  const lowStockCount = inventory.filter(i => i.stock < i.minLevel).length;
  const criticalItems = inventory.filter(i => i.stock < i.minLevel);

  return (
    <div className="p-8 bg-slate-50 min-h-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">District Command Center</h2>
          <p className="text-slate-500">Kanchipuram District, Tamil Nadu</p>
        </div>
        <div className="flex gap-3">
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div> Live System
            </span>
        </div>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium uppercase">Active PHCs</p>
              <h3 className="text-3xl font-bold text-slate-800 mt-2">42</h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                <MapPin size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium uppercase">Total Stock Value</p>
              <h3 className="text-3xl font-bold text-slate-800 mt-2">₹12.5L</h3>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
                <Activity size={24} />
            </div>
          </div>
        </div>

        <div className={`bg-white p-6 rounded-xl shadow-sm border-2 ${lowStockCount > 0 ? 'border-red-400 bg-red-50' : 'border-slate-200'}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className={`${lowStockCount > 0 ? 'text-red-600' : 'text-slate-500'} text-sm font-medium uppercase`}>Stock Alerts</p>
              <h3 className={`text-3xl font-bold mt-2 ${lowStockCount > 0 ? 'text-red-700' : 'text-slate-800'}`}>{lowStockCount}</h3>
            </div>
            <div className={`p-3 rounded-lg ${lowStockCount > 0 ? 'bg-red-200 text-red-700' : 'bg-green-50 text-green-600'}`}>
                <AlertTriangle size={24} />
            </div>
          </div>
          {lowStockCount > 0 && <p className="text-xs text-red-600 mt-2 font-medium">Immediate action required</p>}
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium uppercase">Patient Footfall</p>
              <h3 className="text-3xl font-bold text-slate-800 mt-2">1,240</h3>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                <Users size={24} />
            </div>
          </div>
          <p className="text-xs text-green-600 mt-2 font-medium flex items-center gap-1"><TrendingUp size={12}/> +12% vs last week</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Chart / Map Area Placeholder */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6 min-h-[400px]">
          <h3 className="font-bold text-lg text-slate-800 mb-6">Stock Availability Heatmap</h3>
          {/* Simple CSS Grid visualization of districts */}
          <div className="grid grid-cols-2 gap-4">
              {DISTRICT_CENTERS.map(center => (
                  <div key={center.id} className="p-4 border border-slate-100 rounded-lg flex items-center justify-between hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${center.stockLevel === 'Critical' ? 'bg-red-500 animate-pulse' : center.stockLevel === 'Unknown' ? 'bg-gray-400' : 'bg-green-500'}`}></div>
                          <div>
                              <p className="font-medium text-slate-800">{center.name}</p>
                              <p className="text-xs text-slate-500">{center.status}</p>
                          </div>
                      </div>
                      <span className={`text-xs font-bold px-2 py-1 rounded ${center.stockLevel === 'Critical' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {center.stockLevel}
                      </span>
                  </div>
              ))}
              {/* Add simulated dynamic entry based on inventory */}
              {criticalItems.length > 0 && (
                   <div className="col-span-2 p-4 border border-red-200 bg-red-50 rounded-lg mt-4">
                        <p className="font-bold text-red-800 mb-2">System Alert: Local Inventory Critical</p>
                        <p className="text-sm text-red-700">The current facility has {criticalItems.length} medicines below safety stock levels.</p>
                   </div>
              )}
          </div>
          
          <div className="mt-8 pt-6 border-t border-slate-100">
             <h4 className="font-semibold text-slate-700 mb-3">Consumption Trends (Weekly)</h4>
             <div className="flex items-end gap-2 h-32 w-full">
                {[40, 65, 30, 80, 55, 90, 45].map((h, i) => (
                    <div key={i} className="flex-1 bg-blue-100 rounded-t hover:bg-blue-200 transition-all relative group">
                        <div style={{height: `${h}%`}} className="absolute bottom-0 w-full bg-blue-500 rounded-t"></div>
                    </div>
                ))}
             </div>
             <div className="flex justify-between text-xs text-slate-400 mt-2">
                 <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
             </div>
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="bg-slate-900 text-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-6 border-b border-slate-700 pb-4">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                <Activity size={20} className="text-white" />
            </div>
            <div>
                <h3 className="font-bold text-lg">AI Recommendations</h3>
                <p className="text-xs text-slate-400">VitalLink Intelligence Engine</p>
            </div>
          </div>

          <div className="space-y-4">
            {lowStockCount > 0 ? (
                <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-lg">
                    <p className="text-sm font-semibold text-red-300 mb-1 flex items-center gap-2"><AlertTriangle size={14}/> Critical Shortage</p>
                    <p className="text-xs text-slate-300 mb-3">
                        {criticalItems[0].name} is dangerously low. 
                    </p>
                    <button className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-2 rounded">
                        Auto-Generate Indent
                    </button>
                </div>
            ) : (
                <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-lg">
                    <p className="text-sm font-semibold text-green-400 mb-1">Stock Levels Healthy</p>
                    <p className="text-xs text-slate-300">No immediate actions required.</p>
                </div>
            )}

            <div className="bg-slate-800 p-4 rounded-lg">
                <p className="text-xs text-purple-300 font-semibold mb-2">PREDICTIVE INSIGHT</p>
                <p className="text-sm text-slate-300">
                    Dengue cases rising in neighboring district (Chengalpattu). 
                </p>
                <div className="mt-3 flex gap-2">
                    <button className="flex-1 bg-slate-700 hover:bg-slate-600 text-xs py-2 rounded text-slate-200">Ignore</button>
                    <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-xs py-2 rounded font-medium">Stock Paracetamol</button>
                </div>
            </div>

            <div className="bg-slate-800 p-4 rounded-lg">
                <p className="text-xs text-orange-300 font-semibold mb-2">EXPIRY ALERT</p>
                <p className="text-sm text-slate-300">
                    200 units of Amoxicillin expiring in 30 days at PHC Tiruporur.
                </p>
                <button className="mt-3 w-full border border-slate-600 hover:bg-slate-700 text-slate-300 text-xs py-2 rounded">
                    Initiate Transfer
                </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

// --- MAIN LAYOUT APP ---

const App = () => {
  const [role, setRole] = useState('doctor'); // 'doctor', 'pharmacy', 'admin'
  const [activeTab, setActiveTab] = useState('consult');
  
  // Shared Global State
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState(INITIAL_PATIENTS);

  const renderContent = () => {
    switch (role) {
      case 'doctor':
        return <DoctorInterface activeTab={activeTab} patients={patients} inventory={inventory} setPrescriptions={setPrescriptions} />;
      case 'pharmacy':
        return <PharmacyInterface activeTab={activeTab} prescriptions={prescriptions} setPrescriptions={setPrescriptions} inventory={inventory} setInventory={setInventory} />;
      case 'admin':
        return <AdminDashboard inventory={inventory} activeTab={activeTab} />;
      default:
        return <div>Select a role</div>;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-100 font-sans text-slate-900 overflow-hidden">
      {/* Navigation */}
      <Sidebar role={role} setRole={setRole} activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* Main Content Area */}
      <div className="flex-1 ml-64 overflow-y-auto h-full relative">
        {/* Header Bar */}
        <div className="bg-white h-16 border-b border-slate-200 sticky top-0 z-10 flex items-center justify-between px-8 shadow-sm">
          <h2 className="text-lg font-semibold capitalize text-slate-700">
            {role} Portal <span className="text-slate-400 font-normal">/ {activeTab.replace(/([A-Z])/g, ' $1').trim()}</span>
          </h2>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
                 <div className="w-2 h-2 rounded-full bg-green-500"></div>
                 <span className="text-xs font-medium text-slate-600">Online</span>
             </div>
             <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                 {role.charAt(0).toUpperCase()}
             </div>
          </div>
        </div>
        
        {/* Dynamic Page Content */}
        {renderContent()}
      </div>
    </div>
  );
};

export default App;
