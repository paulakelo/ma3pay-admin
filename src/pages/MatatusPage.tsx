import React, { useState, useEffect } from 'react';
import { useAuth } from '../App';
import { Plus, Map, Trash2, Star } from 'lucide-react';
import { API_URL } from '../lib/api';

export default function MatatusPage() {
  const { token } = useAuth();
  const [matatus, setMatatus] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ plateNumber: '', routeId: '', sacco: '', driverId: '' });
  
  const [editingRouteMatatu, setEditingRouteMatatu] = useState<any>(null);
  const [routeFormData, setRouteFormData] = useState({ routeId: '', routeName: '', origin: '', destination: '' });

  const [deletingMatatu, setDeletingMatatu] = useState<any>(null);
  const [deleteError, setDeleteError] = useState('');

  const [viewingRatingsMatatu, setViewingRatingsMatatu] = useState<any>(null);
  const [matatuRatings, setMatatuRatings] = useState<any>(null);
  const [loadingRatings, setLoadingRatings] = useState(false);

  const fetchData = async () => {
    try {
      const [matatusRes, routesRes, driversRes] = await Promise.all([
        fetch(`${API_URL}/admin/matatus`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_URL}/admin/routes`, { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch(`${API_URL}/admin/drivers`, { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      
      setMatatus(await matatusRes.json());
      setRoutes(await routesRes.json());
      setDrivers(await driversRes.json());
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
      const res = await fetch(`${API_URL}/admin/matatus`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({ plateNumber: '', routeId: '', sacco: '', driverId: '' });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/admin/matatus/${editingRouteMatatu.id}/route`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(routeFormData)
      });
      if (res.ok) {
        setEditingRouteMatatu(null);
        setRouteFormData({ routeId: '', routeName: '', origin: '', destination: '' });
        fetchData();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update route');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMatatu = async () => {
    setDeleteError('');
    try {
      const res = await fetch(`${API_URL}/admin/matatus/${deletingMatatu.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setDeletingMatatu(null);
        fetchData();
      } else {
        setDeleteError(data.error || 'Failed to delete matatu');
      }
    } catch (err) {
      console.error(err);
      setDeleteError('An unexpected error occurred.');
    }
  };

  const handleViewRatings = async (matatu: any) => {
    setViewingRatingsMatatu(matatu);
    setLoadingRatings(true);
    try {
      const res = await fetch(`${API_URL}/app/matatus/${matatu.id}/ratings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMatatuRatings(data);
      } else {
        console.error('Failed to fetch ratings');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRatings(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Matatus</h1>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="-ml-1 mr-2 h-5 w-5" />
          Add Matatu
        </button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {matatus.map((matatu) => (
            <li key={matatu.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-blue-600 truncate">{matatu.plateNumber}</p>
                  <div className="ml-2 flex-shrink-0 flex">
                    <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${matatu.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {matatu.status}
                    </p>
                  </div>
                </div>
                <div className="mt-2 sm:flex sm:justify-between">
                  <div className="sm:flex">
                    <p className="flex items-center text-sm text-gray-500">
                      Route: {matatu.Route?.name || matatu.route || 'N/A'}
                    </p>
                    <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                      Driver: {matatu.Driver?.name || 'Unassigned'}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 space-x-4">
                    <p>Revenue: Ksh {matatu.revenue?.toLocaleString() || 0}</p>
                    <button 
                      onClick={() => handleViewRatings(matatu)} 
                      className="text-yellow-500 hover:text-yellow-600"
                      title="View Ratings"
                    >
                      <Star className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => { 
                        setEditingRouteMatatu(matatu); 
                        setRouteFormData({ 
                          routeId: matatu.RouteId?.toString() || '', 
                          routeName: '', 
                          origin: '', 
                          destination: '' 
                        }); 
                      }} 
                      className="text-blue-600 hover:text-blue-800"
                      title="Change Route"
                    >
                      <Map className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => setDeletingMatatu(matatu)} 
                      className="text-red-600 hover:text-red-800"
                      title="Delete Matatu"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
          {matatus.length === 0 && !loading && (
            <li className="px-4 py-8 text-center text-gray-500">No matatus found.</li>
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
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Add New Matatu</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Plate Number</label>
                      <input type="text" required value={formData.plateNumber} onChange={e => setFormData({...formData, plateNumber: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Route</label>
                      <select value={formData.routeId} onChange={e => setFormData({...formData, routeId: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                        <option value="">Select Route</option>
                        {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Driver</label>
                      <select value={formData.driverId} onChange={e => setFormData({...formData, driverId: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                        <option value="">Select Driver</option>
                        {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Sacco</label>
                      <input type="text" value={formData.sacco} onChange={e => setFormData({...formData, sacco: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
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

      {editingRouteMatatu && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setEditingRouteMatatu(null)}></div>
            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleUpdateRoute}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Change Route for {editingRouteMatatu.plateNumber}</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Select Existing Route</label>
                      <select 
                        value={routeFormData.routeId} 
                        onChange={e => setRouteFormData({...routeFormData, routeId: e.target.value, routeName: ''})} 
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      >
                        <option value="">-- Choose a route --</option>
                        {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                      </select>
                    </div>
                    
                    <div className="relative flex py-2 items-center">
                      <div className="flex-grow border-t border-gray-300"></div>
                      <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">OR create new</span>
                      <div className="flex-grow border-t border-gray-300"></div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">New Route Name</label>
                      <input 
                        type="text" 
                        value={routeFormData.routeName} 
                        onChange={e => setRouteFormData({...routeFormData, routeName: e.target.value, routeId: ''})} 
                        disabled={!!routeFormData.routeId}
                        placeholder="e.g. Nairobi - Thika"
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-100" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Origin (Optional)</label>
                      <input 
                        type="text" 
                        value={routeFormData.origin} 
                        onChange={e => setRouteFormData({...routeFormData, origin: e.target.value})} 
                        disabled={!!routeFormData.routeId}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-100" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Destination (Optional)</label>
                      <input 
                        type="text" 
                        value={routeFormData.destination} 
                        onChange={e => setRouteFormData({...routeFormData, destination: e.target.value})} 
                        disabled={!!routeFormData.routeId}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-100" 
                      />
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button 
                    type="submit" 
                    disabled={!routeFormData.routeId && !routeFormData.routeName}
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                  >
                    Update Route
                  </button>
                  <button type="button" onClick={() => setEditingRouteMatatu(null)} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {deletingMatatu && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => { setDeletingMatatu(null); setDeleteError(''); }}></div>
            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Delete Matatu</h3>
                <p className="text-sm text-gray-500">Are you sure you want to delete the matatu "{deletingMatatu.plateNumber}"? This will also delete all associated reviews, transactions, and payout schedules. This action cannot be undone.</p>
                {deleteError && (
                  <div className="mt-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                    {deleteError}
                  </div>
                )}
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button type="button" onClick={handleDeleteMatatu} className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm">
                  Delete
                </button>
                <button type="button" onClick={() => { setDeletingMatatu(null); setDeleteError(''); }} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewingRatingsMatatu && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => { setViewingRatingsMatatu(null); setMatatuRatings(null); }}></div>
            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Ratings for {viewingRatingsMatatu.plateNumber}
                  </h3>
                  {matatuRatings && (
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-gray-900">{matatuRatings.averageRating || 'N/A'}</span>
                      <Star className="h-6 w-6 text-yellow-400 fill-current" />
                      <span className="text-sm text-gray-500">({matatuRatings.reviewCount} reviews)</span>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 max-h-96 overflow-y-auto">
                  {loadingRatings ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  ) : matatuRatings?.ratings?.length > 0 ? (
                    <ul className="divide-y divide-gray-200">
                      {matatuRatings.ratings.map((rating: any) => (
                        <li key={rating.id} className="py-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <span className="font-medium text-gray-900">{rating.reviewer?.name || 'Anonymous'}</span>
                              <span className="ml-2 text-sm text-gray-500">{new Date(rating.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-medium mr-1">{rating.rating}</span>
                              <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            </div>
                          </div>
                          {rating.comment && (
                            <p className="mt-2 text-sm text-gray-600">{rating.comment}</p>
                          )}
                          {(() => {
                            let tagsArray: string[] = [];
                            if (Array.isArray(rating.tags)) {
                              tagsArray = rating.tags;
                            } else if (typeof rating.tags === 'string' && rating.tags.trim() !== '') {
                              try {
                                tagsArray = JSON.parse(rating.tags);
                                if (!Array.isArray(tagsArray)) {
                                  tagsArray = [rating.tags];
                                }
                              } catch (e) {
                                tagsArray = rating.tags.split(',').map((t: string) => t.trim()).filter(Boolean);
                              }
                            }
                            
                            if (tagsArray.length > 0) {
                              return (
                                <div className="mt-2 flex flex-wrap gap-1">
                                  {tagsArray.map((tag: string, i: number) => (
                                    <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-center text-gray-500 py-8">No ratings found for this matatu.</p>
                  )}
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button type="button" onClick={() => { setViewingRatingsMatatu(null); setMatatuRatings(null); }} className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
