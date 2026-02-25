import React, { useEffect, useRef, useState } from "react";
import DebugPanel from "./DebugPanel";

const ROW_HEIGHT = 40;
const BUFFER = 10;

export default function VirtualGrid({ data }) {
  const scrollRef = useRef();

  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(600);
  const [visibleData, setVisibleData] = useState([]);

  // sorting
  const [sortedData, setSortedData] = useState([]);
  const [sortOrder, setSortOrder] = useState("asc");

  // filtering
  const [filterText, setFilterText] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");

  // selection + editing
  const [selectedRows, setSelectedRows] = useState([]);
  const [editingCell, setEditingCell] = useState(null);

  // column pinning
  const [pinnedColumns, setPinnedColumns] = useState([]);

  // load data
  useEffect(() => {
    setSortedData(data);
    setFilteredData(data);
  }, [data]);

  const totalHeight = filteredData.length * ROW_HEIGHT;

  useEffect(() => {
    if (scrollRef.current) {
      setViewportHeight(scrollRef.current.clientHeight);
    }
  }, []);

  // filtering debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      let temp = [...sortedData];

      if (filterText) {
        temp = temp.filter((row) =>
          row.merchant.toLowerCase().includes(filterText.toLowerCase())
        );
      }

      if (statusFilter) {
        temp = temp.filter((row) => row.status === statusFilter);
      }

      setFilteredData(temp);
    }, 300);

    return () => clearTimeout(timer);
  }, [filterText, sortedData, statusFilter]);

  // virtualization
  useEffect(() => {
    const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
    const end = Math.min(
      filteredData.length,
      Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + BUFFER
    );

    setVisibleData(filteredData.slice(start, end));
  }, [scrollTop, filteredData, viewportHeight]);

  const onScroll = () => {
    requestAnimationFrame(() => {
      if (scrollRef.current) {
        setScrollTop(scrollRef.current.scrollTop);
      }
    });
  };

  // sorting
  const handleSortAmount = () => {
    const newOrder = sortOrder === "asc" ? "desc" : "asc";
    setSortOrder(newOrder);

    const sorted = [...sortedData].sort((a, b) => {
      if (newOrder === "asc") {
        return parseFloat(a.amount) - parseFloat(b.amount);
      } else {
        return parseFloat(b.amount) - parseFloat(a.amount);
      }
    });

    setSortedData(sorted);
  };

  // row selection
  const handleRowClick = (id, event) => {
    if (event.ctrlKey || event.metaKey) {
      setSelectedRows((prev) =>
        prev.includes(id) ? prev : [...prev, id]
      );
    } else {
      setSelectedRows([id]);
    }
  };

  // edit save
  const updateCell = (id, value) => {
    const updated = sortedData.map((row) =>
      row.id === id ? { ...row, merchant: value } : row
    );

    setSortedData(updated);
    setEditingCell(null);
  };

  // pin toggle
  const togglePinColumn = (columnKey) => {
    setPinnedColumns((prev) =>
      prev.includes(columnKey)
        ? prev.filter((col) => col !== columnKey)
        : [...prev, columnKey]
    );
  };

  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const translateY = startIndex * ROW_HEIGHT;
  const renderedCount = visibleData.length;

  return (
    <>
      {/* STATUS FILTER */}
      <div style={{ marginBottom: 10 }}>
        <button
          data-test-id="quick-filter-Completed"
          onClick={() => setStatusFilter("Completed")}
          style={{ marginRight: 8 }}
        >
          Completed
        </button>

        <button
          data-test-id="quick-filter-Pending"
          onClick={() => setStatusFilter("Pending")}
          style={{ marginRight: 8 }}
        >
          Pending
        </button>

        <button onClick={() => setStatusFilter("")}>Clear</button>
      </div>

      {/* MERCHANT FILTER */}
      <div style={{ marginBottom: 10 }}>
        <input
          placeholder="Filter by merchant..."
          data-test-id="filter-merchant"
          onChange={(e) => setFilterText(e.target.value)}
          style={{
            padding: "8px",
            width: "250px",
            marginRight: "10px",
            border: "1px solid gray"
          }}
        />

        <span data-test-id="filter-count">
          Showing {filteredData.length} of {data.length} rows
        </span>
      </div>

      {/* HEADER */}
      <div
        style={{
          display: "flex",
          fontWeight: "bold",
          borderBottom: "2px solid black",
          padding: "8px 10px",
          background: "#f0f0f0",
          minWidth: "900px"
        }}
      >
        <div
          data-test-id="header-id"
          className={pinnedColumns.includes("id") ? "pinned-column" : ""}
          style={{
            width: 80,
            position: pinnedColumns.includes("id") ? "sticky" : "relative",
            left: pinnedColumns.includes("id") ? 0 : "auto",
            background: "#fff",
            zIndex: 3
          }}
        >
          ID
          <button
            data-test-id="pin-column-id"
            onClick={() => togglePinColumn("id")}
            style={{ marginLeft: 5 }}
          >
            📌
          </button>
        </div>

        <div style={{ width: 160 }}>Date</div>
        <div style={{ width: 150 }}>Merchant</div>
        <div style={{ width: 120 }}>Category</div>

        <div
          style={{ width: 120, cursor: "pointer", color: "blue" }}
          data-test-id="header-amount"
          onClick={handleSortAmount}
        >
          Amount {sortOrder === "asc" ? "▲" : "▼"}
        </div>

        <div style={{ width: 120 }}>Status</div>
        <div>Description</div>
      </div>

      {/* GRID */}
      <div
        ref={scrollRef}
        data-test-id="grid-scroll-container"
        onScroll={onScroll}
        style={{
          height: "600px",
          overflow: "auto",
          border: "1px solid #ccc",
          position: "relative",
          background: "#fafafa"
        }}
      >
        <div style={{ height: totalHeight, position: "relative" }}>
          <div
            data-test-id="grid-row-window"
            style={{
              transform: `translateY(${translateY}px)`,
              position: "absolute",
              width: "100%"
            }}
          >
            {visibleData.map((row) => {
              const isSelected = selectedRows.includes(row.id);

              return (
                <div
                  key={row.id}
                  data-test-id={`virtual-row-${row.id}`}
                  data-selected={isSelected ? "true" : "false"}
                  onClick={(e) => handleRowClick(row.id, e)}
                  style={{
                    height: ROW_HEIGHT,
                    display: "flex",
                    borderBottom: "1px solid #eee",
                    padding: "0 10px",
                    alignItems: "center",
                    background: isSelected ? "#d0e7ff" : "#fff",
                    cursor: "pointer",
                    minWidth: "900px"
                  }}
                >
                  <div
                    className={
                      pinnedColumns.includes("id") ? "pinned-column" : ""
                    }
                    style={{
                      width: 80,
                      position: pinnedColumns.includes("id")
                        ? "sticky"
                        : "relative",
                      left: pinnedColumns.includes("id") ? 0 : "auto",
                      background: "#fff",
                      zIndex: 2
                    }}
                  >
                    {row.id}
                  </div>

                  <div style={{ width: 160 }}>
                    {row.date.slice(0, 10)}
                  </div>

                  <div style={{ width: 150 }}>
                    {editingCell === row.id ? (
                      <input
                        autoFocus
                        defaultValue={row.merchant}
                        data-test-id="cell-0-merchant"
                        onBlur={(e) =>
                          updateCell(row.id, e.target.value)
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            updateCell(row.id, e.target.value);
                          }
                        }}
                        style={{ width: "100%" }}
                      />
                    ) : (
                      <span
                        onDoubleClick={() =>
                          setEditingCell(row.id)
                        }
                        style={{ cursor: "pointer" }}
                      >
                        {row.merchant}
                      </span>
                    )}
                  </div>

                  <div style={{ width: 120 }}>{row.category}</div>
                  <div style={{ width: 120 }}>₹{row.amount}</div>
                  <div style={{ width: 120 }}>{row.status}</div>
                  <div>{row.description}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* DEBUG PANEL */}
      <DebugPanel
        renderedRows={renderedCount}
        scrollIndex={startIndex}
        totalRows={filteredData.length}
      />
    </>
  );
}