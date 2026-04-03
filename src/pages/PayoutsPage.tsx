import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { Plus } from 'lucide-react';
import { API_URL } from '../lib/api';

export default function PayoutsPage() {
  const { token } = useAuth();
  const [schedules, setSchedules] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [matatus, setMatatus] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ 
    driverId: '', 
    matatuId: '', 
    frequency: 'WEEKLY', 
    payoutPercentage: '0.8', 
    fixedAmount: '', 
    nextPayoutAt: new Date().toISOString().split('T')[0] 
  });

  const fetchData = async () => {
    try {
      const [schedulesRes, driversRes, matatusRes] = await Promise.all([
        fetch(`${API_URL}/admin/payout-schedules`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_URL}/admin/drivers`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_URL}/admin/matatus`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      
      setSchedules(await schedulesRes.json());
      setDrivers(await driversRes.json());
      setMatatus(await matatusRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        matatuId: formData.matatuId || null,
        fixedAmount: formData.fixedAmount ? parseFloat(formData.fixedAmount) : null,
        payoutPercentage: parseFloat(formData.payoutPercentage)
      };

      const res = await fetch(`${API_URL}/admin/payout-schedules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({ 
          driverId: '', matatuId: '', frequency: 'WEEKLY', 
          payoutPercentage: '0.8', fixedAmount: '', 
          nextPayoutAt: new Date().toISOString().split('T')[0] 
        });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Payout Schedules</h1>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="-ml-1 mr-2 h-5 w-5" />
          Add Schedule
        </button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {schedules.map((schedule) => (
            <li key={schedule.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-blue-600 truncate">
                    {schedule.Driver?.name || 'Unknown Driver'}
                  </p>
                  <div className="ml-2 flex-shrink-0 flex">
                    <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${schedule.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {schedule.status}
                    </p>
                  </div>
                </div>
                <div className="mt-2 sm:flex sm:justify-between">
                  <div className="sm:flex">
                    <p className="flex items-center text-sm text-gray-500">
                      Freq: {schedule.frequency}
                    </p>
                    <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                      {schedule.fixedAmount ? `Fixed: Ksh ${schedule.fixedAmount}` : `Percentage: ${schedule.payoutPercentage * 100}%`}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                    <p>Next Payout: {new Date(schedule.nextPayoutAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </li>
          ))}
          {schedules.length === 0 && !loading && (
            <li className="px-4 py-8 text-center text-gray-500">No payout schedules found.</li>
          )}
        </ul>
      </div>

      {showModal && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setShowModal(false)}></div>
            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Add Payout Schedule</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Driver</label>
                      <select required value={formData.driverId} onChange={e => setFormData({...formData, driverId: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                        <option value="">Select Driver</option>
                        {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Matatu (Optional)</label>
                      <select value={formData.matatuId} onChange={e => setFormData({...formData, matatuId: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                        <option value="">All Matatus for Driver</option>
                        {matatus.filter(m => m.DriverId == formData.driverId).map(m => <option key={m.id} value={m.id}>{m.plateNumber}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Frequency</label>
                      <select value={formData.frequency} onChange={e => setFormData({...formData, frequency: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                        <option value="DAILY">Daily</option>
                        <option value="WEEKLY">Weekly</option>
                        <option value="MONTHLY">Monthly</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Payout Percentage (e.g., 0.8 for 80%)</label>
                      <input type="number" step="0.01" min="0" max="1" value={formData.payoutPercentage} onChange={e => setFormData({...formData, payoutPercentage: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Fixed Amount (Overrides Percentage)</label>
                      <input type="number" value={formData.fixedAmount} onChange={e => setFormData({...formData, fixedAmount: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="Optional" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Next Payout Date</label>
                      <input type="date" required value={formData.nextPayoutAt} onChange={e => setFormData({...formData, nextPayoutAt: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm">
                    Save
                  </button>
                  <button type="button" onClick={() => setShowModal(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
