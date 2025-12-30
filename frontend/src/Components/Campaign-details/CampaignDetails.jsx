import { useState } from "react";
import { useLocation } from "react-router-dom";

export default function CampaignDetails() {
  const location = useLocation();
  const { camp } = location.state; 

 
  return (
    <div className="container-fluid bg-dark vh-100 px-3 p-4">
      <h3 className="text-light">Campaign: {camp.name}</h3>
      <p className="text-light">Template: {camp.template_name}</p>

      <table className="table table-dark table-bordered mt-3">
        <thead>
          <tr>
            <th>Phone</th>
            <th>Status</th>
            <th>Message ID</th>
          </tr>
        </thead>
        <tbody>
          {camp.recipients.map((r, idx) => (
            <tr key={idx}>
              <td>{r.phone_number}</td>
              <td
                className={
                  r.status === "read"
                    ? "text-success"
                    : r.status === "delivered"
                    ? "text-info"
                    : r.status === "sent"
                    ? "text-primary"
                    : r.status === "failed"
                    ? "text-danger"
                    : "text-warning"
                }
              >
                {r.status}
              </td>
              <td>{r.message_id || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}