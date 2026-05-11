"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Dashboard() {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [exportFilter, setExportFilter] = useState("all");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const { data, error } = await supabase.from("registration_summary").select("*");
    if (error) console.error("Error fetching data:", error);
    setRegistrations(data || []);
    setLoading(false);
  }

  const updateStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase
      .from("registrations")
      .update({ status: newStatus })
      .eq("id", id);
    
    if (!error) {
      alert(`Team ${newStatus}!`);
      setSelectedTeam(null);
      fetchData();
    }
  };

  const handleExportExcel = () => {
    const filtered = exportFilter === "all" ? registrations : registrations.filter(r => r.status === exportFilter);
    const dataToExport = filtered.map(reg => ({
      "Team Name": reg.team_name,
      "Status": reg.status.toUpperCase(),
      "Leader": reg.leader_name,
      "Leader USN": reg.leader_usn,
      "Problem Statement": reg.problem_statement,
      "TXN ID": reg.transaction_id
    }));
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Teams");
    XLSX.writeFile(workbook, `Hackfest_Report_${exportFilter}.xlsx`);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    doc.text(`HackFest 2K26 - ${exportFilter.toUpperCase()} Teams`, 14, 15);
    const filtered = exportFilter === "all" ? registrations : registrations.filter(r => r.status === exportFilter);
    const rows = filtered.map(reg => [
      reg.team_name,
      reg.leader_name,
      reg.leader_usn,
      reg.problem_statement,
      reg.status.toUpperCase()
    ]);
    autoTable(doc, {
      startY: 25,
      head: [['Team Name', 'Leader', 'USN', 'Problem Statement', 'Status']],
      body: rows,
      styles: { fontSize: 8 }
    });
    doc.save(`Hackfest_Report_${exportFilter}.pdf`);
  };

  if (loading) return <div style={{padding: "50px", color: "white", textAlign: "center", fontFamily: 'sans-serif'}}>Loading Secure Dashboard...</div>;

  return (
    <div className="dashboard-container">
      {/* NAVBAR */}
      <div className="navbar">
        <h1 style={{ letterSpacing: '-1px' }}>Hackfest 2K26 Admin</h1>
        <button 
          onClick={async () => { await supabase.auth.signOut(); window.location.replace("/login"); }} 
          style={{color: "#ff4444", background: "none", border: "none", cursor: "pointer", fontWeight: "bold"}}
        >
          Logout
        </button>
      </div>

      {/* STATS */}
      <div className="stats-grid">
        <div className="stat-card">
          <small>TOTAL TEAMS</small>
          <h3>{registrations.length}</h3>
        </div>
        <div className="stat-card" style={{borderColor: '#fbbf24'}}>
          <small style={{color: '#fbbf24'}}>PENDING</small>
          <h3 style={{color: '#fbbf24'}}>{registrations.filter(r => r.status === 'pending').length}</h3>
        </div>
        <div className="stat-card" style={{borderColor: '#4ade80'}}>
          <small style={{color: '#4ade80'}}>CONFIRMED</small>
          <h3 style={{color: '#4ade80'}}>{registrations.filter(r => r.status === 'confirmed').length}</h3>
        </div>
      </div>

      {/* EXPORT CONTROLS */}
      <div style={{ background: '#111', padding: '20px', borderRadius: '12px', border: '1px solid #333', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '20px' }}>
        <select 
          value={exportFilter} 
          onChange={(e) => setExportFilter(e.target.value)}
          style={{ background: '#000', color: 'white', border: '1px solid #444', padding: '10px', borderRadius: '6px' }}
        >
          <option value="all">All Registrations</option>
          <option value="confirmed">Confirmed Only</option>
          <option value="rejected">Rejected Only</option>
          <option value="pending">Pending Only</option>
        </select>
        <button onClick={handleExportExcel} style={{ background: '#fff', color: '#000', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Excel</button>
        <button onClick={handleExportPDF} style={{ background: '#333', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>PDF</button>
      </div>

      {/* DATA TABLE */}
      <table className="data-table">
        <thead>
          <tr>
            <th style={{ padding: '15px' }}>Team Name</th>
            <th style={{ padding: '15px' }}>Leader Details</th>
            <th style={{ padding: '15px' }}>Problem Statement</th>
            <th style={{ padding: '15px' }}>Status</th>
            <th style={{ padding: '15px' }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {registrations.map((reg) => (
            <tr key={reg.id}>
              <td style={{ padding: '15px', fontWeight: 'bold' }}>{reg.team_name}</td>
              <td style={{ padding: '15px' }}>
                {reg.leader_name} <br/>
                <small style={{ color: '#666' }}>{reg.leader_usn}</small>
              </td>
              <td style={{ padding: '15px', maxWidth: '300px', fontSize: '13px', color: '#3b82f6' }}>
                {reg.problem_statement}
              </td>
              <td style={{ padding: '15px' }}>
                <span style={{ color: reg.status === 'confirmed' ? '#4ade80' : reg.status === 'pending' ? '#fbbf24' : '#ef4444', fontWeight: 'bold', fontSize: '12px' }}>
                  {reg.status.toUpperCase()}
                </span>
              </td>
              <td style={{ padding: '15px' }}>
                <button onClick={() => setSelectedTeam(reg)} style={{ background: "#3b82f6", color: "white", border: "none", padding: "8px 15px", borderRadius: "6px", cursor: "pointer" }}>
                  View Full Details
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* SIDEBAR DETAIL MODAL */}
      {selectedTeam && (
        <div style={{ position: 'fixed', top: 0, right: 0, width: '450px', height: '100%', background: '#0a0a0a', borderLeft: '2px solid #222', padding: '40px 30px', zIndex: 1000, overflowY: 'auto', boxShadow: '-20px 0 60px rgba(0,0,0,0.9)' }}>
          <button onClick={() => setSelectedTeam(null)} style={{ color: '#666', background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', float: 'right' }}>✕</button>
          
          <h2 style={{color: '#fff', margin: '0 0 5px 0'}}>{selectedTeam.team_name}</h2>
          <p style={{color: '#3b82f6', marginBottom: '30px', fontSize: '14px', fontWeight: 'bold'}}>{selectedTeam.problem_statement}</p>

          <div style={{ marginBottom: '30px' }}>
            <h4 style={{color: '#666', fontSize: '11px', textTransform: 'uppercase'}}>Payment Proof</h4>
            <img 
              src={selectedTeam.payment_screenshot_url} 
              style={{ width: '100%', borderRadius: '10px', marginTop: '10px', border: '1px solid #222' }} 
              onClick={() => window.open(selectedTeam.payment_screenshot_url, '_blank')}
            />
            <p style={{textAlign: 'center', fontSize: '10px', color: '#444', marginTop: '10px'}}>TXN: {selectedTeam.transaction_id}</p>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '40px', paddingBottom: '40px' }}>
            <button onClick={() => updateStatus(selectedTeam.id, 'confirmed')} style={{ flex: 1, background: '#16a34a', color: 'white', border: 'none', padding: '15px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}>APPROVE</button>
            <button onClick={() => updateStatus(selectedTeam.id, 'rejected')} style={{ flex: 1, background: '#dc2626', color: 'white', border: 'none', padding: '15px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}>REJECT</button>
          </div>
        </div>
      )}
    </div>
  );
}