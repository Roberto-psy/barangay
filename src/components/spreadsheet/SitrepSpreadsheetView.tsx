import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BARANGAYS_LIST } from '../../data/initialData';
import { SitrepRow } from '../../types';
import {
  CloudRain,
  Save,
  Download,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Waves,
  Car,
  Users,
  Building2,
  Trash2,
  Clock,
  Radio,
} from 'lucide-react';

export const SitrepSpreadsheetView: React.FC = () => {
  const {
    sitrep,
    currentUser,
    updateSitrepRow,
    addSitrepRow,
    deleteSitrepRow,
    saveSitrepChanges,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterBarangay, setFilterBarangay] = useState('ALL');
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState(false);
  const [isAddRowModalOpen, setIsAddRowModalOpen] = useState(false);

  // New Sitrep Row Form State
  const [newSitrep, setNewSitrep] = useState({
    barangay: currentUser?.barangay && currentUser.role === 'barangay' ? currentUser.barangay : BARANGAYS_LIST[0],
    timeObserved: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    weatherCondition: 'Heavy Continuous Rainfall',
    severityLevel: 'Moderate / Alert' as SitrepRow['severityLevel'],
    locationPurok: 'Purok 1',
    incidentDescription: '',
    waterLevelStatus: 'Alert Level' as SitrepRow['waterLevelStatus'],
    roadPassability: 'Passable to All Vehicles' as SitrepRow['roadPassability'],
    affectedFamiliesCount: 0,
    evacuationStatus: 'No evacuation required; monitoring situation',
    actionsTaken: 'BDRRMC team alerted residents and cleared drainage',
  });

  const isAdmin = currentUser?.role === 'admin';
  const myBarangay = currentUser?.barangay;

  const filteredRows = sitrep.rows.filter((row) => {
    const matchesSearch =
      row.incidentDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.weatherCondition.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.locationPurok.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.barangay.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesBarangay =
      filterBarangay === 'ALL' || row.barangay === filterBarangay;

    const matchesSeverity =
      filterSeverity === 'ALL' || row.severityLevel === filterSeverity;

    return matchesSearch && matchesBarangay && matchesSeverity;
  });

  // Calculate live statistics
  const criticalCount = sitrep.rows.filter(
    (r) => r.severityLevel === 'Heavy / Critical' || r.waterLevelStatus === 'Critical / Overflow'
  ).length;

  const alertCount = sitrep.rows.filter(
    (r) => r.severityLevel === 'Moderate / Alert' || r.waterLevelStatus === 'Alert Level'
  ).length;

  const blockedRoadCount = sitrep.rows.filter(
    (r) => r.roadPassability === 'Not Passable / Blocked'
  ).length;

  const totalEvacuees = sitrep.rows.reduce(
    (acc, r) => acc + (Number(r.affectedFamiliesCount) || 0),
    0
  );

  const handleCellChange = (
    rowId: string,
    field: keyof SitrepRow,
    value: string | number
  ) => {
    updateSitrepRow(rowId, { [field]: value });
    setHasUnsavedChanges(true);
  };

  const handleSaveBroadcast = () => {
    saveSitrepChanges();
    setHasUnsavedChanges(false);
    setSaveSuccessNotice(true);
    setTimeout(() => {
      setSaveSuccessNotice(false);
    }, 4000);
  };

  const handleExportCSV = () => {
    const headers = [
      'Barangay',
      'Time Observed',
      'Weather Condition',
      'Severity Level',
      'Location / Purok',
      'Incident Description',
      'Water Level Status',
      'Road Passability',
      'Affected Families',
      'Evacuation Status',
      'Actions Taken',
      'Last Reporter',
      'Last Updated',
    ];

    const csvRows = [
      headers.join(','),
      ...sitrep.rows.map((r) =>
        [
          `"${r.barangay}"`,
          `"${r.timeObserved}"`,
          `"${r.weatherCondition}"`,
          `"${r.severityLevel}"`,
          `"${r.locationPurok}"`,
          `"${r.incidentDescription.replace(/"/g, '""')}"`,
          `"${r.waterLevelStatus}"`,
          `"${r.roadPassability}"`,
          r.affectedFamiliesCount,
          `"${r.evacuationStatus.replace(/"/g, '""')}"`,
          `"${r.actionsTaken.replace(/"/g, '""')}"`,
          `"${r.updatedBy}"`,
          `"${r.lastUpdated}"`,
        ].join(',')
      ),
    ];

    const blob = new Blob([csvRows.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MDRRMO_Lakewood_SITREP_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddNewRowSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSitrep.incidentDescription.trim()) return;

    addSitrepRow({
      barangay: newSitrep.barangay,
      timeObserved: newSitrep.timeObserved.trim(),
      weatherCondition: newSitrep.weatherCondition.trim(),
      severityLevel: newSitrep.severityLevel,
      locationPurok: newSitrep.locationPurok.trim(),
      incidentDescription: newSitrep.incidentDescription.trim(),
      waterLevelStatus: newSitrep.waterLevelStatus,
      roadPassability: newSitrep.roadPassability,
      affectedFamiliesCount: Number(newSitrep.affectedFamiliesCount) || 0,
      evacuationStatus: newSitrep.evacuationStatus.trim(),
      actionsTaken: newSitrep.actionsTaken.trim(),
    });

    setIsAddRowModalOpen(false);
    setHasUnsavedChanges(true);
    setNewSitrep({
      barangay: currentUser?.barangay && currentUser.role === 'barangay' ? currentUser.barangay : BARANGAYS_LIST[0],
      timeObserved: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      weatherCondition: 'Heavy Continuous Rainfall',
      severityLevel: 'Moderate / Alert',
      locationPurok: 'Purok 1',
      incidentDescription: '',
      waterLevelStatus: 'Alert Level',
      roadPassability: 'Passable to All Vehicles',
      affectedFamiliesCount: 0,
      evacuationStatus: 'No evacuation required; monitoring situation',
      actionsTaken: 'BDRRMC team alerted residents and cleared drainage',
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Title - Floating Glass */}
      <div className="bg-slate-950/50 backdrop-blur-md border border-white/15 rounded-2xl p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-300 border border-teal-400/30 flex items-center justify-center shrink-0 shadow-md">
              <CloudRain className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Barangay Climate & Disaster Situational Report (SITREP)
                </h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-900/60 text-teal-300 border border-teal-700/50 flex items-center gap-1">
                  <Radio className="w-3 h-3 text-rose-400 animate-pulse" />
                  <span>24/7 Live Monitoring</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                Collaborative weather & incident sheet: Each barangay reports their live rainfall intensity, observation time,
                lake & river water levels, and road situations. Clicking <strong className="text-emerald-400 font-semibold">Save & Broadcast</strong> updates MDRRMO Lakewood and all barangays instantly.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center flex-wrap gap-2.5">
            <button
              onClick={() => setIsAddRowModalOpen(true)}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4 text-teal-400" />
              <span>Add Incident / Climate Log</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Download SITREP CSV spreadsheet"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Export (CSV / Excel)</span>
            </button>

            <button
              onClick={handleSaveBroadcast}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all shadow-sm ${
                hasUnsavedChanges
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white ring-2 ring-emerald-400/50 animate-pulse'
                  : 'bg-emerald-700 hover:bg-emerald-600 text-white'
              }`}
            >
              <Save className="w-4 h-4" />
              <span>
                {hasUnsavedChanges ? 'Save & Broadcast Live' : 'Saved to System'}
              </span>
            </button>
          </div>
        </div>

        {/* Save Success Notice */}
        {saveSuccessNotice && (
          <div className="mt-4 p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>
                SITREP successfully updated! MDRRMO Lakewood Central Operations and all barangays have been notified.
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">
              Last saved: {sitrep.lastModified}
            </span>
          </div>
        )}
      </div>

      {/* KPI Weather & Calamity Monitoring Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Critical Alerts */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Critical / Heavy Rains</p>
            <p className="text-xl font-bold text-rose-400 font-mono tabular-nums mt-0.5">
              {criticalCount} <span className="text-xs font-normal text-slate-500">barangays</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Torrential rain or rising water
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Moderate Alerts */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Moderate Alert Status</p>
            <p className="text-xl font-bold text-amber-400 font-mono tabular-nums mt-0.5">
              {alertCount} <span className="text-xs font-normal text-slate-500">reports</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Steady rain under surveillance
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center">
            <Waves className="w-5 h-5" />
          </div>
        </div>

        {/* Blocked Roads */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Blocked / Impassable Roads</p>
            <p className="text-xl font-bold text-white font-mono tabular-nums mt-0.5">
              {blockedRoadCount} <span className="text-xs font-normal text-slate-500">areas</span>
            </p>
            <p className="text-[11px] text-emerald-400 mt-0.5">
              {sitrep.rows.length - blockedRoadCount} roads passable
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
            <Car className="w-5 h-5" />
          </div>
        </div>

        {/* Evacuated Families */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Evacuated Families</p>
            <p className="text-xl font-bold text-teal-400 font-mono tabular-nums mt-0.5">
              {totalEvacuees} <span className="text-xs font-normal text-slate-500">families</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Pre-emptively relocated
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900 p-3.5 rounded-xl border border-slate-800">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search weather description, purok, or barangay..."
            className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>

        {/* Filter by Barangay */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={filterBarangay}
            onChange={(e) => setFilterBarangay(e.target.value)}
            className="bg-slate-950 text-xs text-slate-200 border border-slate-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="ALL">All Barangays (Lakewood)</option>
            {BARANGAYS_LIST.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {/* Filter by Severity */}
        <select
          value={filterSeverity}
          onChange={(e) => setFilterSeverity(e.target.value)}
          className="bg-slate-950 text-xs text-slate-200 border border-slate-700 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500"
        >
          <option value="ALL">All Severity Levels</option>
          <option value="Heavy / Critical">Heavy / Critical</option>
          <option value="Moderate / Alert">Moderate / Alert</option>
          <option value="Advisory">Advisory</option>
          <option value="Normal">Normal</option>
        </select>
      </div>

      {/* Interactive Collaborative Spreadsheet Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        
        {/* Header Info */}
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-950/70 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">Consolidated Barangay Situational Matrix</span>
            <span>·</span>
            <span>{filteredRows.length} active logs</span>
            {currentUser && (
              <>
                <span>·</span>
                <span className="text-emerald-400 font-medium">
                  Active User: {currentUser.barangay}
                </span>
              </>
            )}
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Last synchronized: {sitrep.lastModified}</span>
          </div>
        </div>

        {/* Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/90 text-slate-400 border-b border-slate-800 font-semibold select-none">
                <th className="py-3 px-3.5 min-w-[150px]">Barangay</th>
                <th className="py-3 px-3 min-w-[100px]">Time Observed</th>
                <th className="py-3 px-3.5 min-w-[160px]">Weather Condition</th>
                <th className="py-3 px-3.5 min-w-[140px]">Severity Level</th>
                <th className="py-3 px-3.5 min-w-[130px]">Purok / Location</th>
                <th className="py-3 px-4 min-w-[280px]">Situational Description (What happened)</th>
                <th className="py-3 px-3.5 min-w-[140px]">Water Level Status</th>
                <th className="py-3 px-3.5 min-w-[160px]">Road Passability</th>
                <th className="py-3 px-3 min-w-[90px] text-right">Evacuees</th>
                <th className="py-3 px-4 min-w-[220px]">Actions Taken / Response</th>
                <th className="py-3 px-3.5 min-w-[150px]">Last Reporter</th>
                <th className="py-3 px-2 min-w-[50px] text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredRows.map((row) => {
                const isMyRow = isAdmin || (myBarangay && row.barangay === myBarangay);

                return (
                  <tr
                    key={row.id}
                    className={`transition-colors ${
                      isMyRow
                        ? 'bg-teal-950/20 hover:bg-teal-950/30'
                        : 'hover:bg-slate-850/60'
                    }`}
                  >
                    {/* Barangay */}
                    <td className="py-2.5 px-3.5 font-medium text-slate-200">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{row.barangay}</span>
                      </div>
                      {isMyRow && (
                        <span className="inline-block mt-0.5 text-[9px] px-1.5 py-0.2 rounded bg-emerald-900/60 text-emerald-300 border border-emerald-700/40">
                          {isAdmin ? 'Admin Edit' : 'Your Barangay'}
                        </span>
                      )}
                    </td>

                    {/* Time Observed (Editable) */}
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-300">
                      {isMyRow ? (
                        <input
                          type="text"
                          value={row.timeObserved}
                          onChange={(e) =>
                            handleCellChange(row.id, 'timeObserved', e.target.value)
                          }
                          className="w-20 bg-slate-950 border border-slate-700/80 rounded px-1.5 py-0.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500 font-mono"
                        />
                      ) : (
                        row.timeObserved
                      )}
                    </td>

                    {/* Weather Condition (Editable) */}
                    <td className="py-2.5 px-3.5">
                      {isMyRow ? (
                        <input
                          type="text"
                          value={row.weatherCondition}
                          onChange={(e) =>
                            handleCellChange(row.id, 'weatherCondition', e.target.value)
                          }
                          className="w-full bg-slate-950 border border-slate-700/80 rounded px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500 font-medium"
                        />
                      ) : (
                        <span className="font-semibold text-slate-200">{row.weatherCondition}</span>
                      )}
                    </td>

                    {/* Severity Level (Editable) */}
                    <td className="py-2.5 px-3.5">
                      {isMyRow ? (
                        <select
                          value={row.severityLevel}
                          onChange={(e) =>
                            handleCellChange(
                              row.id,
                              'severityLevel',
                              e.target.value as SitrepRow['severityLevel']
                            )
                          }
                          className="w-full bg-slate-950 border border-slate-700/80 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                        >
                          <option value="Normal">Normal</option>
                          <option value="Advisory">Advisory</option>
                          <option value="Moderate / Alert">Moderate / Alert</option>
                          <option value="Heavy / Critical">Heavy / Critical</option>
                        </select>
                      ) : (
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                            row.severityLevel === 'Heavy / Critical'
                              ? 'bg-rose-950 text-rose-300 border border-rose-700'
                              : row.severityLevel === 'Moderate / Alert'
                              ? 'bg-amber-950 text-amber-300 border border-amber-700'
                              : row.severityLevel === 'Advisory'
                              ? 'bg-blue-950 text-blue-300 border border-blue-700'
                              : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          }`}
                        >
                          {row.severityLevel}
                        </span>
                      )}
                    </td>

                    {/* Location / Purok (Editable) */}
                    <td className="py-2.5 px-3.5">
                      {isMyRow ? (
                        <input
                          type="text"
                          value={row.locationPurok}
                          onChange={(e) =>
                            handleCellChange(row.id, 'locationPurok', e.target.value)
                          }
                          className="w-full bg-slate-950 border border-slate-700/80 rounded px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                        />
                      ) : (
                        <span className="text-slate-300">{row.locationPurok}</span>
                      )}
                    </td>

                    {/* Incident Description (Editable) */}
                    <td className="py-2.5 px-4">
                      {isMyRow ? (
                        <textarea
                          rows={2}
                          value={row.incidentDescription}
                          onChange={(e) =>
                            handleCellChange(row.id, 'incidentDescription', e.target.value)
                          }
                          className="w-full bg-slate-950 border border-slate-700/80 rounded px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500 leading-snug"
                        />
                      ) : (
                        <p className="text-slate-200 leading-snug">{row.incidentDescription}</p>
                      )}
                    </td>

                    {/* Water Level Status (Editable) */}
                    <td className="py-2.5 px-3.5">
                      {isMyRow ? (
                        <select
                          value={row.waterLevelStatus}
                          onChange={(e) =>
                            handleCellChange(
                              row.id,
                              'waterLevelStatus',
                              e.target.value as SitrepRow['waterLevelStatus']
                            )
                          }
                          className="w-full bg-slate-950 border border-slate-700/80 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                        >
                          <option value="Normal">Normal</option>
                          <option value="Alert Level">Alert Level</option>
                          <option value="Critical / Overflow">Critical / Overflow</option>
                        </select>
                      ) : (
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                            row.waterLevelStatus === 'Critical / Overflow'
                              ? 'bg-rose-950 text-rose-300 border border-rose-700'
                              : row.waterLevelStatus === 'Alert Level'
                              ? 'bg-amber-950 text-amber-300 border border-amber-700'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {row.waterLevelStatus}
                        </span>
                      )}
                    </td>

                    {/* Road Passability (Editable) */}
                    <td className="py-2.5 px-3.5">
                      {isMyRow ? (
                        <select
                          value={row.roadPassability}
                          onChange={(e) =>
                            handleCellChange(
                              row.id,
                              'roadPassability',
                              e.target.value as SitrepRow['roadPassability']
                            )
                          }
                          className="w-full bg-slate-950 border border-slate-700/80 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                        >
                          <option value="Passable to All Vehicles">Passable to All Vehicles</option>
                          <option value="Passable to Heavy Only">Passable to Heavy Only</option>
                          <option value="Not Passable / Blocked">Not Passable / Blocked</option>
                        </select>
                      ) : (
                        <span
                          className={`text-xs ${
                            row.roadPassability === 'Not Passable / Blocked'
                              ? 'text-rose-400 font-bold'
                              : row.roadPassability === 'Passable to Heavy Only'
                              ? 'text-amber-400 font-medium'
                              : 'text-slate-300'
                          }`}
                        >
                          {row.roadPassability}
                        </span>
                      )}
                    </td>

                    {/* Evacuees Count (Editable) */}
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {isMyRow ? (
                        <input
                          type="number"
                          value={row.affectedFamiliesCount}
                          onChange={(e) =>
                            handleCellChange(
                              row.id,
                              'affectedFamiliesCount',
                              Number(e.target.value)
                            )
                          }
                          className="w-16 text-right bg-slate-950 border border-slate-700/80 rounded px-1.5 py-0.5 text-xs text-teal-300 focus:outline-none focus:ring-1 focus:ring-teal-500 font-mono"
                        />
                      ) : (
                        <span className="text-teal-300">{row.affectedFamiliesCount}</span>
                      )}
                    </td>

                    {/* Actions Taken (Editable) */}
                    <td className="py-2.5 px-4">
                      {isMyRow ? (
                        <input
                          type="text"
                          value={row.actionsTaken}
                          onChange={(e) =>
                            handleCellChange(row.id, 'actionsTaken', e.target.value)
                          }
                          className="w-full bg-slate-950 border border-slate-700/80 rounded px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                        />
                      ) : (
                        <span className="text-slate-300 text-xs">{row.actionsTaken}</span>
                      )}
                    </td>

                    {/* Last Reporter */}
                    <td className="py-2.5 px-3.5 text-[11px] text-slate-400">
                      <div className="truncate max-w-[140px] text-slate-300 font-medium">
                        {row.updatedBy}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {row.lastUpdated}
                      </div>
                    </td>

                    {/* Delete row */}
                    <td className="py-2.5 px-2 text-center">
                      {isMyRow && (
                        <button
                          onClick={() => deleteSitrepRow(row.id)}
                          className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                          title="Delete entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredRows.length === 0 && (
          <div className="text-center py-12 px-4">
            <CloudRain className="w-10 h-10 mx-auto text-slate-600 mb-2" />
            <p className="text-sm font-semibold text-slate-300">
              No situational climate reports found
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Click "Add Incident / Climate Log" to submit the first observation.
            </p>
          </div>
        )}
      </div>

      {/* Add New SITREP Climate Incident Modal */}
      {isAddRowModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-6 my-6">
            <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <CloudRain className="w-5 h-5 text-teal-400" />
              <span>Log Barangay Climate & Situational Incident</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Enter real-time rainfall, time of observation, water levels, and emergency actions taken.
            </p>

            <form onSubmit={handleAddNewRowSubmit} className="space-y-3.5">
              {/* Barangay & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Barangay
                  </label>
                  <select
                    value={newSitrep.barangay}
                    onChange={(e) =>
                      setNewSitrep({ ...newSitrep, barangay: e.target.value })
                    }
                    disabled={!isAdmin && !!currentUser?.barangay}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    {BARANGAYS_LIST.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Time Observed
                  </label>
                  <input
                    type="text"
                    value={newSitrep.timeObserved}
                    onChange={(e) =>
                      setNewSitrep({ ...newSitrep, timeObserved: e.target.value })
                    }
                    placeholder="e.g. 08:30 AM"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                    required
                  />
                </div>
              </div>

              {/* Weather & Severity */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Weather Condition
                  </label>
                  <input
                    type="text"
                    value={newSitrep.weatherCondition}
                    onChange={(e) =>
                      setNewSitrep({ ...newSitrep, weatherCondition: e.target.value })
                    }
                    placeholder="e.g. Heavy Continuous Rain"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Severity Level
                  </label>
                  <select
                    value={newSitrep.severityLevel}
                    onChange={(e) =>
                      setNewSitrep({
                        ...newSitrep,
                        severityLevel: e.target.value as SitrepRow['severityLevel'],
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Advisory">Advisory</option>
                    <option value="Moderate / Alert">Moderate / Alert</option>
                    <option value="Heavy / Critical">Heavy / Critical</option>
                  </select>
                </div>
              </div>

              {/* Location Purok */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Location / Affected Purok <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={newSitrep.locationPurok}
                  onChange={(e) =>
                    setNewSitrep({ ...newSitrep, locationPurok: e.target.value })
                  }
                  placeholder="e.g. Purok 3 Lakeside & Riverbanks"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  required
                />
              </div>

              {/* Detailed Situational Description */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Situational Description (What happened, rain intensity, flooding) <span className="text-rose-400">*</span>
                </label>
                <textarea
                  value={newSitrep.incidentDescription}
                  onChange={(e) =>
                    setNewSitrep({ ...newSitrep, incidentDescription: e.target.value })
                  }
                  rows={2}
                  placeholder="Describe rain volume, runoff depth, rockslide, or current situation..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  required
                />
              </div>

              {/* Water Level & Road Passability */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Water Level Status
                  </label>
                  <select
                    value={newSitrep.waterLevelStatus}
                    onChange={(e) =>
                      setNewSitrep({
                        ...newSitrep,
                        waterLevelStatus: e.target.value as SitrepRow['waterLevelStatus'],
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Alert Level">Alert Level</option>
                    <option value="Critical / Overflow">Critical / Overflow</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Road Passability
                  </label>
                  <select
                    value={newSitrep.roadPassability}
                    onChange={(e) =>
                      setNewSitrep({
                        ...newSitrep,
                        roadPassability: e.target.value as SitrepRow['roadPassability'],
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="Passable to All Vehicles">Passable to All Vehicles</option>
                    <option value="Passable to Heavy Only">Passable to Heavy Only</option>
                    <option value="Not Passable / Blocked">Not Passable / Blocked</option>
                  </select>
                </div>
              </div>

              {/* Affected Families & Actions Taken */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Affected / Evacuated Families
                  </label>
                  <input
                    type="number"
                    value={newSitrep.affectedFamiliesCount}
                    onChange={(e) =>
                      setNewSitrep({
                        ...newSitrep,
                        affectedFamiliesCount: Number(e.target.value),
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Actions Taken / Response
                  </label>
                  <input
                    type="text"
                    value={newSitrep.actionsTaken}
                    onChange={(e) =>
                      setNewSitrep({ ...newSitrep, actionsTaken: e.target.value })
                    }
                    placeholder="e.g. BDRRMC Tanods deployed"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddRowModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-semibold shadow-xs"
                >
                  Submit Situational Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
