import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import styles from "./CampaignHistory.module.css";
import { Bars } from "react-loader-spinner";

export default function CampaignHistory() {
  const [Allcampaigns, setAllCampaigns] = useState([]);
  const [isloading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  //for sorting table

  const [sortColumn, setSortColumn] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");

  //function to handle sort
  const handleSort = (column) => {
    const order = sortColumn == column && sortOrder === "asc" ? "desc" : "asc";
    const sorted = [...Allcampaigns].sort((a, b) => {
      let valA = a[column];
      let valB = b[column];

      // For recipients array length
      if (column === "recipients") {
        valA = a.recipients.length;
        valB = b.recipients.length;
      }

      if (typeof valA === "string") {
        return order === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      } else {
        return order === "asc" ? valA - valB : valB - valA;
      }
    });

    setSortColumn(column);
    setSortOrder(order);
    setAllCampaigns(sorted);
  };

  const fetchCampaigns = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get(
        "https://chatbotdemo.digipresence.net/campiagn/getAllCampaigns",
        {
          headers: {
            token: localStorage.getItem("token"),
            "Content-Type": "application/json",
          },
        }
      );
      if (res.data?.success) setAllCampaigns(res.data?.campaigns);
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      console.error(error);
      toast.error("Failed to load campaigns");
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    fetchCampaigns();
  }, []);
  return (
    <>
      <div className="container-fluid bg-dark vh-100 px-3">
        <nav className="navbar bg-dark p-3">
          <div className="container-fluid d-flex justify-content-between align-items-center">
            <h3 className={`${styles.mainColor}`}>Campaign History</h3>
            <Link to="/Campaign">
              <button className={`btn p-2 text-light border-0`}>
                <i className=" text-light fa-solid fa-arrow-left me-3 "></i>
                Back
              </button>
            </Link>
          </div>
        </nav>
        <div
          className={`card mx-2 bg-dark d-flex flex-column align-items-center justify-content-center text-center p-5 ${styles.border}`}
        >
          {isloading ? (
            <Bars
              height="100"
              width="100"
              color="#6fa36eff"
              ariaLabel="loading"
              wrapperStyle={{}}
              wrapperClass=""
              visible={true}
              className="mb-5"
            />
          ) : Allcampaigns.length === 0 ? (
            <p>No campaigns created yet.</p>
          ) : (
            <table
              className={`table table-dark bg-dark table-hover ${styles.border} ${styles.tableFadeIn}`}
            >
              <thead className="table-light text-dark mb-2">
                <tr>
                  <th
                    onClick={() => handleSort("name")}
                    style={{ cursor: "pointer" }}
                  >
                    Name
                    {sortColumn === "name" &&
                      (sortOrder === "asc" ? " ↑" : " ↓")}
                  </th>
                  <th
                    onClick={() => handleSort("template_name")}
                    style={{ cursor: "pointer" }}
                  >
                    Template Name
                   {sortColumn === "template_name" && (
        sortOrder === "asc" ? " ↑" : " ↓"
      )}
                  </th>
                  <th
                    onClick={() => handleSort("recipients")}
                    style={{ cursor: "pointer" }}
                  >
                    Recipients
                      {sortColumn === "recipients" && (
        sortOrder === "asc" ? " ↑" : " ↓"
      )}
                  </th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {Allcampaigns?.map((camp) => (
                  <tr key={camp._id}>
                    <td>{camp.name}</td>
                    <td>{camp.template_name}</td>
                    <td>{camp.recipients.length}</td>
                    <td>
                      <button
                        className={`btn btn-primary btn-sm ${styles.btnColor}`}
                        onClick={() =>
                          navigate(`/campaignDetails/${camp._id}`, {
                            state: { camp },
                          })
                        }
                      >
                        View Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
