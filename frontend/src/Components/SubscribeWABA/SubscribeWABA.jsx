import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export default function SubscribeWABA() {
  const [wabAs, setWabAs] = useState([]);

  useEffect(() => {
    fetchWABAs();
  }, []);

  const fetchWABAs = async () => {
    try {
      
      const res = await axios.get("https://chatbotdemo.digipresence.net/admin/getAllWABAS");
      console.log("response when fetching ALLWABAS", res.data.wabas);
      

 const wabasWithFields = res.data.wabas.map((waba) => ({
        ...waba,
        callback_url: "",
        verify_token: "",
      }));
      setWabAs(wabasWithFields);




    } catch (err) {
      console.error("Error While fetching WABAS",err);
    }
  };

  // const handleSubscribe = async (waba_id) => {
  //   try {
  //     const token = localStorage.getItem("token");
  //     const res = await axios.post(
  //       "https://chatbotdemo.digipresence.net/api/subscribeWABA",
  //       { waba_id , token},

  //     );
  //     console.log('handle subscribe response in fe',res?.data)
  //     toast.success(res.data.message);
  //   } catch (err) {
  //     console.log('Error when handle subscribe response in fe',err)
  //     toast.error(err.response?.data?.error || "Error subscribing WABA");
  //   }
  // };

  // return (
  //   <div className="container mt-5">
  //     <h2 className="text-center mb-4">All Customer WABAs</h2>
  //     <table className="table table-bordered text-center">
  //       <thead>
  //         <tr>
  //           <th>Customer Name</th>
  //           <th>WABA ID</th>
  //           <th>Phone Number ID</th>
  //           <th>Action</th>
  //         </tr>
  //       </thead>
  //       <tbody>
  //         {wabAs?.map((item) => (
  //           <tr key={item._id}>
  //             <td>{item.userId.username}</td>
  //             <td>{item.waba_id}</td>
  //             <td>{item.phone_number_id}</td>
  //             <td>
  //               <button
  //                 className="btn btn-primary"
  //                 onClick={() => handleSubscribe(item.waba_id)}
  //               >
  //                 Subscribe
  //               </button>
  //             </td>
  //           </tr>
  //         ))}
  //       </tbody>
  //     </table>
  //   </div>
  // );

// ==============================
 // Handle input change for URL and token fields
  const handleInputChange = (id, field, value) => {
    setWabAs((prev) =>
      prev.map((item) => (item._id === id ? { ...item, [field]: value } : item))
    );
  };

  // Handle subscribe action
  const handleSubscribe = async (waba_id, callback_url, verify_token) => {
    try {
      if (!callback_url || !verify_token) {
        toast.warn("Please enter both Webhook URL and Verify Token");
        return;
      }

      const token = localStorage.getItem("token");

      const res = await axios.post("https://chatbotdemo.digipresence.net/api/subscribeWABA", {
        waba_id,
        token,
        callback_url,
        verify_token,
      });

      console.log("Subscribe response:", res.data);
      toast.success(res.data.message);
    } catch (err) {
      console.error("Error subscribing WABA:", err);
      toast.error(
        err.response?.data?.error?.message || "Error subscribing WABA"
      );
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">All Customer WABAs</h2>
      <table className="table table-bordered text-center">
        <thead>
          <tr>
            <th>Customer Name</th>
            <th>WABA ID</th>
            <th>Phone Number ID</th>
            <th>Webhook URL</th>
            <th>Verify Token</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {wabAs?.map((item) => (
            <tr key={item._id}>
              <td>{item.userId.username}</td>
              <td>{item.waba_id}</td>
              <td>{item.phone_number_id}</td>
              <td>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter webhook URL"
                  value={item.callback_url}
                  onChange={(e) =>
                    handleInputChange(item._id, "callback_url", e.target.value)
                  }
                />
              </td>
              <td>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter verify token"
                  value={item.verify_token}
                  onChange={(e) =>
                    handleInputChange(item._id, "verify_token", e.target.value)
                  }
                />
              </td>
              <td>
                <button
                  className="btn btn-primary"
                  onClick={() =>
                    handleSubscribe(
                      item.waba_id,
                      item.callback_url,
                      item.verify_token
                    )
                  }
                >
                  Subscribe
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
















