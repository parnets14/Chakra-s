import { useEffect, useState } from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import Table from '../../components/Table';
import api from '../../services/api';
import toast from 'react-hot-toast';

const columns = [
  { key: 'name', label: 'Vendor Name' },
  { key: 'category', label: 'Category' },
  { key: 'gstNumber', label: 'GST Number' },
  { key: 'contactPerson', label: 'Contact Person' },
  { key: 'phone', label: 'Phone' },
  { key: 'paymentTerms', label: 'Payment Terms' },
  {
    key: 'isActive', label: 'Status',
    render: row => (
      <span className={`badge ${row.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
        {row.isActive ? 'Active' : 'Inactive'}
      </span>
    )
  },
];

export default function VendorList() {
  const [vendors, setVendors] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', category: '', gstNumber: '', contactPerson: '', phone: '', email: '' });

  useEffect(() => {
    api.get('/vendors').then(r => setVendors(r.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/vendors', form);
      setVendors([res.data, ...vendors]);
      setShowForm(false);
      toast.success('Vendor added');
    } catch { toast.error('Failed to add vendor'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Vendors</h2>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowForm(!showForm)}>
          <PlusIcon className="w-4 h-4" /> Add Vendor
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h3 className="text-sm font-semibold mb-4">New Vendor</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            {['name', 'category', 'gstNumber', 'contactPerson', 'phone', 'email'].map(field => (
              <div key={field}>
                <label className="block text-xs font-medium text-gray-600 mb-1 capitalize">{field}</label>
                <input className="input" value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} />
              </div>
            ))}
            <div className="col-span-2 flex gap-2 justify-end">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn-primary">Save Vendor</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <Table columns={columns} data={vendors} />
      </div>
    </div>
  );
}
