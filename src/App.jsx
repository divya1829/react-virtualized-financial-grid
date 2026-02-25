import React, { useEffect, useState } from "react";
import VirtualGrid from "./components/VirtualGrid";

function App() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("/transactions.json")
      .then((res) => res.json())
      .then((json) => {
        setData(json);
      });
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Million Data Virtual Grid</h2>
      {data.length === 0 ? (
        <h3>Loading 1M records...</h3>
      ) : (
        <VirtualGrid data={data} />
      )}
    </div>
  );
}

export default App;