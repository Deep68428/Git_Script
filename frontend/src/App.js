// import React, { useState } from 'react';
// import axios from 'axios';
// import './App.css';

// function App() {
//   const [file, setFile] = useState(null);
//   const [fileName, setFileName] = useState('');
//   const [tableData, setTableData] = useState([]);
//   const [progressLogs, setProgressLogs] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [filter, setFilter] = useState('all');

//   const handleFileChange = (e) => {
//     const uploadedFile = e.target.files[0];
//     if (uploadedFile && uploadedFile.name.endsWith('.xlsx')) {
//       setFile(uploadedFile);
//       setFileName(uploadedFile.name);
//       setError(''); 
//     } else {
//       alert('Only .xlsx files are allowed!');
//     }
//   };

//   const getStatusClass = (log) => {
//     if (log.includes('✅') || log.includes('📅') || log.includes('🕒')) return 'status success';
//     if (log.includes('❌')) return 'status warning';
//     return 'status neutral';
//   };

//   const handleUpload = async () => {
//     if (!file) {
//       alert('Please select an Excel file first.');
//       return;
//     }

//     const formData = new FormData();
//     formData.append('file', file);

//     setLoading(true);
//     setProgressLogs([]);
//     setTableData([]);
//     setError('');

//     const eventSource = new EventSource('http://localhost:5000/stream-progress');

//     eventSource.onmessage = (event) => {
//       const data = event.data;

//       if (data.includes('__COMPLETE__')) {
//         eventSource.close();
//         setLoading(false);
//       } else {
//         try {
//           const parsed = JSON.parse(data);

//           if (parsed.type === 'task_result') {
//             setProgressLogs((prev) => [
//               ...prev,
//               `✅ Processed: ${parsed.git_id} (${parsed.title})`,
//             ]);
//             setTableData((prev) => [...prev, parsed]);
//           } else if (parsed.type === 'error') {
//             setProgressLogs((prev) => [...prev, `❌ ${parsed.message}`]);
//           }
//         } catch {
//           setProgressLogs((prev) => [...prev, data]);
//         }
//       }
//     };

//     //       let receivedCount = 0;

//     // eventSource.onmessage = (event) => {
//     //   const data = event.data;

//     //   if (data.includes('__COMPLETE__')) {
//     //     eventSource.close();
//     //     setLoading(false);
//     //   } else {
//     //     try {
//     //       const parsed = JSON.parse(data);

//     //       if (parsed.type === 'task_result') {
//     //         receivedCount += 1;

//     //         setProgressLogs((prev) => [
//     //           ...prev,
//     //           `✅ Processed: ${parsed.git_id} (${parsed.title})`,
//     //         ]);
//     //         setTableData((prev) => [...prev, parsed]);

//     //         if (receivedCount >=5) {
//     //           eventSource.close(); // Stop streaming after 5 tasks
//     //           setLoading(false);
//     //         }
//     //       } else if (parsed.type === 'error') {
//     //         setProgressLogs((prev) => [...prev, `❌ ${parsed.message}`]);
//     //       }
//     //     } catch {
//     //       setProgressLogs((prev) => [...prev, data]);
//     //     }
//     //   }
//     // };


//     try {
//       await axios.post('http://localhost:5000/upload', formData);
//     } catch (err) {
//       setError(err.response?.data?.error || err.message);
//       setLoading(false);
//     }
//   };

//   const taskStats = tableData.reduce(
//     (acc, task) => {
//       const logs = [
//         task.assignee_log,
//         task.due_date_log,
//         task.milestone_log,
//         task.time_estimate_log
//       ];
//       logs.forEach((log) => {
//         if (log.includes('✅') || log.includes('📅') || log.includes('🕒')) acc.success++;
//         else if (log.includes('❌')) acc.skipped++;
//       });
//       acc.total++;
//       return acc;
//     },
//     { success: 0, skipped: 0, total: 0 }
//   );

//   const filteredTasks = tableData.filter((task) => {
//     const logs = [
//       task.assignee_log,
//       task.due_date_log,
//       task.milestone_log,
//       task.time_estimate_log
//     ];
//     if (filter === 'all') return true;
//     if (filter === 'success') return logs.some(log => log.includes('✅') || log.includes('📅') || log.includes('🕒'));
//     if (filter === 'skipped') return logs.some(log => log.includes('❌'));
//     return true;
    
//   });

//   const getFilteredLog = (log) => {
//     if (filter === 'all') return log;
//     if (filter === 'success' && (log.includes('✅') || log.includes('📅') || log.includes('🕒'))) return log;
//     if (filter === 'skipped' && log.includes('❌')) return log;
//     return '';
//   };

//   return (
//     <div className="app-container">
//       <div className="app-card">
//         <header className="app-header">
//           <h1>GitLab Automation Tool</h1>
//         </header>

//         <div className="upload-section">
//           <div className="button-container">
//             <button
//               className={`filter-button ${filter === 'all' ? 'active' : ''}`}
//               onClick={() => setFilter('all')}
//             >
//               📋 All: {taskStats.total}
//             </button>
//             <button
//               className={`filter-button success ${filter === 'success' ? 'active' : ''}`}
//               onClick={() => setFilter('success')}
//             >
//               ✅ Success: {taskStats.success}
//             </button>
//             <button
//               className={`filter-button warning ${filter === 'skipped' ? 'active' : ''}`}
//               onClick={() => setFilter('skipped')}
//             >
//               ❌ Skipped: {taskStats.skipped}
//             </button>
//             <label className="file-label">
//               <input type="file" accept=".xlsx" onChange={handleFileChange} className="file-input" />
//               Browse Excel File
//             </label>
//             <button onClick={handleUpload} disabled={loading} className={`upload-button ${loading ? 'disabled' : ''}`}>
//               {loading ? (
//                 <>
//                   <svg className="spinner" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                     <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
//                   </svg>
//                   Uploading...
//                 </>
//               ) : (
//                 <>Upload & Simulate</>
//               )}
//             </button>
//           </div>
//         </div>

//         {fileName && <p className="file-name">Selected: {fileName}</p>}
//         {error && <p className="error-msg">Error: {error}</p>}

//         {tableData.length > 0 && (
//           <div className="table-section">
//             <h2>Structured Task Table</h2>
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>GIT ID</th>
//                     <th>Title</th>
//                     <th>Assignee</th>
//                     <th>Due Date</th>
//                     <th>Milestone</th>
//                     <th>Time Estimate</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredTasks.map((task, idx) => (
//                     <tr key={idx}>
//                       <td>{task.git_id}</td>
//                       <td>{task.title}</td>
//                       <td>{getFilteredLog(task.assignee_log) && (
//                         <span className={getStatusClass(task.assignee_log)}>{getFilteredLog(task.assignee_log)}</span>
//                       )}</td>
//                       <td>{getFilteredLog(task.due_date_log) && (
//                         <span className={getStatusClass(task.due_date_log)}>{getFilteredLog(task.due_date_log)}</span>
//                       )}</td>
//                       <td>{getFilteredLog(task.milestone_log) && (
//                         <span className={getStatusClass(task.milestone_log)}>{getFilteredLog(task.milestone_log)}</span>
//                       )}</td>
//                       <td>{getFilteredLog(task.time_estimate_log) && (
//                         <span className={getStatusClass(task.time_estimate_log)}>{getFilteredLog(task.time_estimate_log)}</span>
//                       )}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default App; //original code









// import React, { useState } from 'react';
// import axios from 'axios';
// import './App.css';

// function App() {
//   const [file, setFile] = useState(null);
//   const [fileName, setFileName] = useState('');
//   const [tableData, setTableData] = useState([]);
//   const [progressLogs, setProgressLogs] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [filter, setFilter] = useState('all');

//   const handleFileChange = (e) => {
//     const uploadedFile = e.target.files[0];
//     if (uploadedFile && uploadedFile.name.endsWith('.xlsx')) {
//       setFile(uploadedFile);
//       setFileName(uploadedFile.name);
//       setError('');
//     } else {
//       alert('Only .xlsx files are allowed!');
//     }
//   };

//   const getStatusClass = (log) => {
//     if (log.includes('✅') || log.includes('📅') || log.includes('🕒')) return 'status success';
//     if (log.includes('❌')) return 'status warning';
//     return 'status neutral';
//   };

//   const handleUpload = async () => {
//     if (!file) {
//       alert('Please select an Excel file first.');
//       return;
//     }

//     const formData = new FormData();
//     formData.append('file', file);

//     setLoading(true);
//     setProgressLogs([]);
//     setTableData([]);
//     setError('');

//     const eventSource = new EventSource('http://localhost:5000/stream-progress');

//     eventSource.onmessage = (event) => {
//       const data = event.data;

//       if (data.includes('__COMPLETE__')) {
//         eventSource.close();
//         setLoading(false);
//       } else {
//         try {
//           const parsed = JSON.parse(data);

//           if (parsed.type === 'task_result') {
//             setProgressLogs((prev) => [
//               ...prev,
//               `✅ Processed: ${parsed.git_id} (${parsed.title})`,
//             ]);
//             setTableData((prev) => [...prev, parsed]);
//           } else if (parsed.type === 'error') {
//             setProgressLogs((prev) => [...prev, `❌ ${parsed.message}`]);
//           }
//         } catch {
//           setProgressLogs((prev) => [...prev, data]);
//         }
//       }
//     };

//     try {
//       await axios.post('http://localhost:5000/upload', formData);
//     } catch (err) {
//       setError(err.response?.data?.error || err.message);
//       setLoading(false);
//     }
//   };

//   const taskStats = tableData.reduce(
//     (acc, task) => {
//       const logs = [
//         task.assignee_log,
//         task.due_date_log,
//         task.milestone_log,
//         task.time_estimate_log,
//       ];
//       logs.forEach((log) => {
//         if (log.includes('✅') || log.includes('📅') || log.includes('🕒')) acc.success++;
//         else if (log.includes('❌')) acc.skipped++;
//       });
//       acc.total++;
//       return acc;
//     },
//     { success: 0, skipped: 0, total: 0 }
//   );

//   const filteredTasks = tableData
//     .filter((task) => {
//       const logs = [
//         task.assignee_log,
//         task.due_date_log,
//         task.milestone_log,
//         task.time_estimate_log,
//       ];
//       if (filter === 'all') return true;
//       if (filter === 'success') return logs.some((log) => log.includes('✅') || log.includes('📅') || log.includes('🕒'));
//       if (filter === 'skipped') return logs.some((log) => log.includes('❌'));
//       return true;
//     })
    

//   const getFilteredLog = (log) => {
//     if (filter === 'all') return log;
//     if (filter === 'success' && (log.includes('✅') || log.includes('📅') || log.includes('🕒'))) return log;
//     if (filter === 'skipped' && log.includes('❌')) return log;
//     return '';
//   };

//   return (
//     <div className="app-container">
//       <div className="app-card">
//         <header className="app-header">
//           <h1>GitLab Automation Tool</h1>
//         </header>

//         <div className="upload-section">
//           <div className="button-container">
//             <button
//               className={`filter-button ${filter === 'all' ? 'active' : ''}`}
//               onClick={() => setFilter('all')}
//             >
//               📋 All: {taskStats.total}
//             </button>
//             <button
//               className={`filter-button success ${filter === 'success' ? 'active' : ''}`}
//               onClick={() => setFilter('success')}
//             >
//               ✅ Success: {taskStats.success}
//             </button>
//             <button
//               className={`filter-button warning ${filter === 'skipped' ? 'active' : ''}`}
//               onClick={() => setFilter('skipped')}
//             >
//               ❌ Skipped: {taskStats.skipped}
//             </button>
//             <label className="file-label">
//               <input type="file" accept=".xlsx" onChange={handleFileChange} className="file-input" />
//               Browse Excel File
//             </label>
//             <button
//               onClick={handleUpload}
//               disabled={loading}
//               className={`upload-button ${loading ? 'disabled' : ''}`}
//             >
//               {loading ? (
//                 <>
//                   <svg className="spinner" viewBox="0 0 24 24">
//                     <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                     <path
//                       className="opacity-75"
//                       fill="currentColor"
//                       d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
//                     />
//                   </svg>
//                   Uploading...
//                 </>
//               ) : (
//                 <>Upload & Simulate</>
//               )}
//             </button>
//           </div>
//         </div>

//         {fileName && <p className="file-name">Selected: {fileName}</p>}
//         {error && <p className="error-msg">Error: {error}</p>}

//         {tableData.length > 0 ? (
//           <div className="table-section">
//             <h2>Structured Task Table</h2>
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>GIT ID</th>
//                     <th>Title</th>
//                     <th>Assignee</th>
//                     <th>Due Date</th>
//                     <th>Milestone</th>
//                     <th>Time Estimate</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredTasks.map((task, idx) => (
//                     <tr key={idx}>
//                       <td>{task.git_id}</td>
//                       <td>{task.title}</td>
//                       <td>
//                         {getFilteredLog(task.assignee_log) && (
//                           <span className={getStatusClass(task.assignee_log)}>
//                             {getFilteredLog(task.assignee_log)}
//                           </span>
//                         )}
//                       </td>
//                       <td>
//                         {getFilteredLog(task.due_date_log) && (
//                           <span className={getStatusClass(task.due_date_log)}>
//                             {getFilteredLog(task.due_date_log)}
//                           </span>
//                         )}
//                       </td>
//                       <td>
//                         {getFilteredLog(task.milestone_log) && (
//                           <span className={getStatusClass(task.milestone_log)}>
//                             {getFilteredLog(task.milestone_log)}
//                           </span>
//                         )}
//                       </td>
//                       <td>
//                         {getFilteredLog(task.time_estimate_log) && (
//                           <span className={getStatusClass(task.time_estimate_log)}>
//                             {getFilteredLog(task.time_estimate_log)}
//                           </span>
//                         )}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         ) : (
//           <p>No tasks to display.</p>
//         )}
//       </div>
//     </div>
//   );
// }

// export default App;


// import React, { useState } from 'react';
// import axios from 'axios';
// import './App.css';

// function App() {
//   const [file, setFile] = useState(null);
//   const [fileName, setFileName] = useState('');
//   const [tableData, setTableData] = useState([]);
//   const [progressLogs, setProgressLogs] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [filter, setFilter] = useState('all');
//   const [chunkStart, setChunkStart] = useState(0);
//   const chunkSize = 5;

//   const handleFileChange = (e) => {
//     const uploadedFile = e.target.files[0];
//     if (uploadedFile && uploadedFile.name.endsWith('.xlsx')) {
//       setFile(uploadedFile);
//       setFileName(uploadedFile.name);
//       setError('');
//     } else {
//       alert('Only .xlsx files are allowed!');
//     }
//   };

//   const getStatusClass = (log) => {
//     if (log.includes('✅') || log.includes('📅') || log.includes('🕒')) return 'status success';
//     if (log.includes('❌')) return 'status warning';
//     return 'status neutral';
//   };

//   const handleUpload = async () => {
//     if (!file) {
//       alert('Please select an Excel file first.');
//       return;
//     }

//     const formData = new FormData();
//     formData.append('file', file);

//     setLoading(true);
//     setProgressLogs([]);
//     setTableData([]);
//     setError('');
//     setChunkStart(0); // Reset chunk index

//     try {
//       await axios.post('http://localhost:5000/upload', formData);
//       setLoading(false);
//       alert("✅ File uploaded! Click 'Load Next 5 Tasks' to process.");
//     } catch (err) {
//       setError(err.response?.data?.error || err.message);
//       setLoading(false);
//     }
//   };

//   const loadNextChunk = () => {
//     setLoading(true);
//     const start = chunkStart;
//     const end = start + chunkSize;

//     const eventSource = new EventSource(`http://localhost:5000/stream-progress?start=${start}&end=${end}`);

//     eventSource.onmessage = (event) => {
//       const data = event.data;

//       if (data.includes('__COMPLETE__')) {
//         eventSource.close();
//         setChunkStart(end); // Advance for next chunk
//         setLoading(false);
//       } else {
//         try {
//           const parsed = JSON.parse(data);
//           if (parsed.type === 'task_result') {
//             setProgressLogs((prev) => [
//               ...prev,
//               `✅ Processed: ${parsed.git_id} (${parsed.title})`,
//             ]);
//             setTableData((prev) => [...prev, parsed]);
//           } else if (parsed.type === 'error') {
//             setProgressLogs((prev) => [...prev, `❌ ${parsed.message}`]);
//           }
//         } catch {
//           setProgressLogs((prev) => [...prev, data]);
//         }
//       }
//     };

//     eventSource.onerror = () => {
//       eventSource.close();
//       setLoading(false);
//       setError('❌ Stream connection failed.');
//     };
//   };

//   const taskStats = tableData.reduce(
//     (acc, task) => {
//       const logs = [
//         task.assignee_log,
//         task.due_date_log,
//         task.milestone_log,
//         task.time_estimate_log,
//       ];
//       logs.forEach((log) => {
//         if (log.includes('✅') || log.includes('📅') || log.includes('🕒')) acc.success++;
//         else if (log.includes('❌')) acc.skipped++;
//       });
//       acc.total++;
//       return acc;
//     },
//     { success: 0, skipped: 0, total: 0 }
//   );

//   const filteredTasks = tableData.filter((task) => {
//     const logs = [
//       task.assignee_log,
//       task.due_date_log,
//       task.milestone_log,
//       task.time_estimate_log,
//     ];
//     if (filter === 'all') return true;
//     if (filter === 'success') return logs.some(log => log.includes('✅') || log.includes('📅') || log.includes('🕒'));
//     if (filter === 'skipped') return logs.some(log => log.includes('❌'));
//     return true;
//   });

//   const getFilteredLog = (log) => {
//     if (filter === 'all') return log;
//     if (filter === 'success' && (log.includes('✅') || log.includes('📅') || log.includes('🕒'))) return log;
//     if (filter === 'skipped' && log.includes('❌')) return log;
//     return '';
//   };

//   return (
//     <div className="app-container">
//       <div className="app-card">
//         <header className="app-header">
//           <h1>GitLab Automation Tool</h1>
//         </header>

//         <div className="upload-section">
//           <div className="button-container">
//             <button className={`filter-button ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
//               📋 All: {taskStats.total}
//             </button>
//             <button className={`filter-button success ${filter === 'success' ? 'active' : ''}`} onClick={() => setFilter('success')}>
//               ✅ Success: {taskStats.success}
//             </button>
//             <button className={`filter-button warning ${filter === 'skipped' ? 'active' : ''}`} onClick={() => setFilter('skipped')}>
//               ❌ Skipped: {taskStats.skipped}
//             </button>

//             <label className="file-label">
//               <input type="file" accept=".xlsx" onChange={handleFileChange} className="file-input" />
//               Browse Excel File
//             </label>

//             <button onClick={handleUpload} disabled={loading} className={`upload-button ${loading ? 'disabled' : ''}`}>
//               {loading ? 'Uploading...' : '📤 Upload File'}
//             </button>

//             <button onClick={loadNextChunk} disabled={loading} className={`upload-button ${loading ? 'disabled' : ''}`}>
//               {loading ? 'Loading...' : `▶️ Load Next ${chunkSize} Tasks`}
//             </button>
//           </div>
//         </div>

//         {fileName && <p className="file-name">Selected: {fileName}</p>}
//         {error && <p className="error-msg">Error: {error}</p>}

//         {tableData.length > 0 && (
//           <div className="table-section">
//             <h2>Structured Task Table</h2>
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>GIT ID</th>
//                     <th>Title</th>
//                     <th>Assignee</th>
//                     <th>Due Date</th>
//                     <th>Milestone</th>
//                     <th>Time Estimate</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredTasks.map((task, idx) => (
//                     <tr key={idx}>
//                       <td>{task.git_id}</td>
//                       <td>{task.title}</td>
//                       <td>{getFilteredLog(task.assignee_log) && <span className={getStatusClass(task.assignee_log)}>{getFilteredLog(task.assignee_log)}</span>}</td>
//                       <td>{getFilteredLog(task.due_date_log) && <span className={getStatusClass(task.due_date_log)}>{getFilteredLog(task.due_date_log)}</span>}</td>
//                       <td>{getFilteredLog(task.milestone_log) && <span className={getStatusClass(task.milestone_log)}>{getFilteredLog(task.milestone_log)}</span>}</td>
//                       <td>{getFilteredLog(task.time_estimate_log) && <span className={getStatusClass(task.time_estimate_log)}>{getFilteredLog(task.time_estimate_log)}</span>}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         )}

//         {progressLogs.length > 0 && (
//           <div className="log-section">
//             <h3>Logs</h3>
//             <ul className="log-list">
//               {progressLogs.map((log, idx) => (
//                 <li key={idx}>{log}</li>
//               ))}
//             </ul>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default App;

//csutom+load5+
// import React, { useState } from 'react';
// import axios from 'axios';
// import './App.css';

// function App() {
//   const [file, setFile] = useState(null);
//   const [fileName, setFileName] = useState('');
//   const [tableData, setTableData] = useState([]);
//   const [progressLogs, setProgressLogs] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [filter, setFilter] = useState('all');
//   const [chunkStart, setChunkStart] = useState(0);
//   const chunkSize = 5;
//   const [customStart, setCustomStart] = useState('');
//   const [customEnd, setCustomEnd] = useState('');

//   const handleFileChange = (e) => {
//     const uploadedFile = e.target.files[0];
//     if (uploadedFile && uploadedFile.name.endsWith('.xlsx')) {
//       setFile(uploadedFile);
//       setFileName(uploadedFile.name);
//       setError('');
//     } else {
//       alert('Only .xlsx files are allowed!');
//     }
//   };

//   const getStatusClass = (log) => {
//     if (log.includes('✅') || log.includes('📅') || log.includes('🕒')) return 'status success';
//     if (log.includes('❌')) return 'status warning';
//     return 'status neutral';
//   };

//   const handleUpload = async () => {
//     if (!file) {
//       alert('Please select an Excel file first.');
//       return;
//     }

//     const formData = new FormData();
//     formData.append('file', file);

//     setLoading(true);
//     setProgressLogs([]);
//     setTableData([]);
//     setError('');
//     setChunkStart(0);

//     try {
//       await axios.post('http://localhost:5000/upload', formData);
//       setLoading(false);
//       alert("✅ File uploaded! Click 'Load Next 5 Tasks' or set a custom range.");
//     } catch (err) {
//       setError(err.response?.data?.error || err.message);
//       setLoading(false);
//     }
//   };

//   const loadNextChunk = () => {
//     const start = chunkStart;
//     const end = start + chunkSize;
//     loadRange(start, end, true);
//   };

//   const loadCustomRange = () => {
//     const start = parseInt(customStart);
//     const end = parseInt(customEnd);

//     if (isNaN(start) || isNaN(end) || start < 0 || end <= start) {
//       alert('Please enter valid numeric start and end values (end > start).');
//       return;
//     }

//     loadRange(start, end, false);
//   };

//   const loadRange = (start, end, isNextChunk) => {
//     setLoading(true);

//     const eventSource = new EventSource(`http://localhost:5000/stream-progress?start=${start}&end=${end}`);

//     eventSource.onmessage = (event) => {
//       const data = event.data;

//       if (data.includes('__COMPLETE__')) {
//         eventSource.close();
//         if (isNextChunk) setChunkStart(end);
//         setLoading(false);
//       } else {
//         try {
//           const parsed = JSON.parse(data);
//           if (parsed.type === 'task_result') {
//             setProgressLogs((prev) => [
//               ...prev,
//               `✅ Processed: ${parsed.git_id} (${parsed.title})`,
//             ]);
//             setTableData((prev) => [...prev, parsed]);
//           } else if (parsed.type === 'error') {
//             setProgressLogs((prev) => [...prev, `❌ ${parsed.message}`]);
//           }
//         } catch {
//           setProgressLogs((prev) => [...prev, data]);
//         }
//       }
//     };

//     eventSource.onerror = () => {
//       eventSource.close();
//       setLoading(false);
//       setError('❌ Stream connection failed.');
//     };
//   };

//   const taskStats = tableData.reduce(
//     (acc, task) => {
//       const logs = [
//         task.assignee_log,
//         task.due_date_log,
//         task.milestone_log,
//         task.time_estimate_log,
//       ];
//       logs.forEach((log) => {
//         if (log.includes('✅') || log.includes('📅') || log.includes('🕒')) acc.success++;
//         else if (log.includes('❌')) acc.skipped++;
//       });
//       acc.total++;
//       return acc;
//     },
//     { success: 0, skipped: 0, total: 0 }
//   );

//   const filteredTasks = tableData.filter((task) => {
//     const logs = [
//       task.assignee_log,
//       task.due_date_log,
//       task.milestone_log,
//       task.time_estimate_log,
//     ];
//     if (filter === 'all') return true;
//     if (filter === 'success') return logs.some(log => log.includes('✅') || log.includes('📅') || log.includes('🕒'));
//     if (filter === 'skipped') return logs.some(log => log.includes('❌'));
//     return true;
//   });

//   const getFilteredLog = (log) => {
//     if (filter === 'all') return log;
//     if (filter === 'success' && (log.includes('✅') || log.includes('📅') || log.includes('🕒'))) return log;
//     if (filter === 'skipped' && log.includes('❌')) return log;
//     return '';
//   };

//   return (
//     <div className="app-container">
//       <div className="app-card">
//         <header className="app-header">
//           <h1>GitLab Automation Tool</h1>
//         </header>

//         <div className="upload-section">
//           <div className="button-container">
//             <button className={`filter-button ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
//               📋 All: {taskStats.total}
//             </button>
//             <button className={`filter-button success ${filter === 'success' ? 'active' : ''}`} onClick={() => setFilter('success')}>
//               ✅ Success: {taskStats.success}
//             </button>
//             <button className={`filter-button warning ${filter === 'skipped' ? 'active' : ''}`} onClick={() => setFilter('skipped')}>
//               ❌ Skipped: {taskStats.skipped}
//             </button>

//             <label className="file-label">
//               <input type="file" accept=".xlsx" onChange={handleFileChange} className="file-input" />
//               Browse Excel File
//             </label>

//             <button onClick={handleUpload} disabled={loading} className={`upload-button ${loading ? 'disabled' : ''}`}>
//               {loading ? 'Uploading...' : '📤 Upload File'}
//             </button>

//             <button onClick={loadNextChunk} disabled={loading} className={`upload-button ${loading ? 'disabled' : ''}`}>
//               {loading ? 'Loading...' : `▶️ Load Next ${chunkSize} Tasks`}
//             </button>

//             <div className="custom-range">
//               <input
//                 type="number"
//                 placeholder="Start"
//                 value={customStart}
//                 onChange={(e) => setCustomStart(e.target.value)}
//                 className="range-input"
//               />
//               <input
//                 type="number"
//                 placeholder="End"
//                 value={customEnd}
//                 onChange={(e) => setCustomEnd(e.target.value)}
//                 className="range-input"
//               />
//               <button onClick={loadCustomRange} disabled={loading} className={`upload-button ${loading ? 'disabled' : ''}`}>
//                 {loading ? 'Loading...' : `🔢 Load ${customStart}-${customEnd}`}
//               </button>
//             </div>
//           </div>
//         </div>

//         {fileName && <p className="file-name">Selected: {fileName}</p>}
//         {error && <p className="error-msg">Error: {error}</p>}

//         {tableData.length > 0 && (
//           <div className="table-section">
//             <h2>Structured Task Table</h2>
//             <div className="table-wrapper">
//               <table>
//                 <thead>
//                   <tr>
//                     <th>GIT ID</th>
//                     <th>Title</th>
//                     <th>Assignee</th>
//                     <th>Due Date</th>
//                     <th>Milestone</th>
//                     <th>Time Estimate</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredTasks.map((task, idx) => (
//                     <tr key={idx}>
//                       <td>{task.git_id}</td>
//                       <td>{task.title}</td>
//                       <td>{getFilteredLog(task.assignee_log) && <span className={getStatusClass(task.assignee_log)}>{getFilteredLog(task.assignee_log)}</span>}</td>
//                       <td>{getFilteredLog(task.due_date_log) && <span className={getStatusClass(task.due_date_log)}>{getFilteredLog(task.due_date_log)}</span>}</td>
//                       <td>{getFilteredLog(task.milestone_log) && <span className={getStatusClass(task.milestone_log)}>{getFilteredLog(task.milestone_log)}</span>}</td>
//                       <td>{getFilteredLog(task.time_estimate_log) && <span className={getStatusClass(task.time_estimate_log)}>{getFilteredLog(task.time_estimate_log)}</span>}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         )}

//         {progressLogs.length > 0 && (
//           <div className="log-section">
//             <h3>Logs</h3>
//             <ul className="log-list">
//               {progressLogs.map((log, idx) => (
//                 <li key={idx}>{log}</li>
//               ))}
//             </ul>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default App;
import React, { useState, useRef } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [tableData, setTableData] = useState([]);
  const [progressLogs, setProgressLogs] = useState([]);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [loadingAll, setLoadingAll] = useState(false);
  const [loadingCustom, setLoadingCustom] = useState(false);
  const [lastProcessedIndex, setLastProcessedIndex] = useState(-1);

  const eventSourceRef = useRef(null);

  const handleFileChange = async (e) => {
    const uploadedFile = e.target.files[0];
    if (uploadedFile && uploadedFile.name.endsWith('.xlsx')) {
      setFile(uploadedFile);
      setFileName(uploadedFile.name);
      setError('');
      setLastProcessedIndex(-1);
      setTableData([]);
      setProgressLogs([]);

      const formData = new FormData();
      formData.append('file', uploadedFile);
      try {
        await axios.post('http://localhost:5000/upload', formData);
        alert("✅ File uploaded successfully! Now choose Upload All or Upload Range.");
      } catch (err) {
        setError(err.response?.data?.error || err.message);
      }
    } else {
      alert('Only .xlsx files are allowed!');
    }
  };

  const getStatusClass = (log) => {
    if (log.includes('✅') || log.includes('📅') || log.includes('🕒')) return 'status success';
    if (log.includes('❌')) return 'status warning';
    return 'status neutral';
  };

  const stopProcessing = async () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    try {
      await axios.post('http://localhost:5000/stop');
      setProgressLogs((prev) => [...prev, '🛑 Processing stopped by user.']);
    } catch (err) {
      setError('❌ Failed to stop on server.');
    }

    setLoadingAll(false);
    setLoadingCustom(false);
  };

  const resetSession = async () => {
    stopProcessing();
    try {
      await axios.get('http://localhost:5000/reset');
      setProgressLogs((prev) => [...prev, '♻️ Session reset.']);
    } catch (err) {
      setError('❌ Failed to reset session on server.');
    }
    setTableData([]);
    setProgressLogs([]);
    setLastProcessedIndex(-1);
    setCustomStart('');
    setCustomEnd('');
    setError('');
  };

  const loadRange = (start, end, doneCallback = () => {}) => {
    const endpoint = end === -1
      ? `http://localhost:5000/stream-progress?start=${start}`
      : `http://localhost:5000/stream-progress?start=${start}&end=${end}`;

    const eventSource = new EventSource(endpoint);
    eventSourceRef.current = eventSource;

    eventSource.onmessage = (event) => {
      const data = event.data;

      if (data.includes('__COMPLETE__')) {
        eventSource.close();
        eventSourceRef.current = null;
        doneCallback();
      } else {
        try {
          const parsed = JSON.parse(data);
          if (parsed.type === 'task_result') {
            setProgressLogs((prev) => [
              ...prev,
              `✅ Processed: ${parsed.git_id} (${parsed.title})`,
            ]);
            setTableData((prev) => {
              setLastProcessedIndex(prev.length);  // update resume index
              return [...prev, parsed];
            });
          } else if (parsed.type === 'error') {
            setProgressLogs((prev) => [...prev, `❌ ${parsed.message}`]);
          }
        } catch {
          setProgressLogs((prev) => [...prev, data]);
        }
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
      eventSourceRef.current = null;
      doneCallback();
      setError('❌ Stream connection failed.');
    };
  };

  const loadAll = () => {
    setLoadingAll(true);
    setLoadingCustom(false);
    loadRange(0, -1, () => setLoadingAll(false));
  };

  const loadCustomRange = () => {
    const start = parseInt(customStart);
    const end = parseInt(customEnd);

    if (isNaN(start) || isNaN(end) || start < 0 || end <= start) {
      alert('Please enter valid numeric start and end values (end > start).');
      return;
    }

    setLoadingCustom(true);
    setLoadingAll(false);
    loadRange(start, end, () => setLoadingCustom(false));
  };

  const resumeProcessing = () => {
    const resumeIndex = lastProcessedIndex + 1;
    if (resumeIndex >= 0) {
      setLoadingAll(true);
      setLoadingCustom(false);
      loadRange(resumeIndex, -1, () => setLoadingAll(false));
    } else {
      alert('No previous session found to resume.');
    }
  };

  const taskStats = tableData.reduce(
    (acc, task) => {
      const logs = [
        task.assignee_log,
        task.due_date_log,
        task.milestone_log,
        task.time_estimate_log,
      ];
      logs.forEach((log) => {
        if (log.includes('✅') || log.includes('📅') || log.includes('🕒')) acc.success++;
        else if (log.includes('❌')) acc.skipped++;
      });
      acc.total++;
      return acc;
    },
    { success: 0, skipped: 0, total: 0 }
  );

  const filteredTasks = tableData.filter((task) => {
    const logs = [
      task.assignee_log,
      task.due_date_log,
      task.milestone_log,
      task.time_estimate_log,
    ];
    if (filter === 'all') return true;
    if (filter === 'success') return logs.some(log => log.includes('✅') || log.includes('📅') || log.includes('🕒'));
    if (filter === 'skipped') return logs.some(log => log.includes('❌'));
    return true;
  });

  const getFilteredLog = (log) => {
    if (filter === 'all') return log;
    if (filter === 'success' && (log.includes('✅') || log.includes('📅') || log.includes('🕒'))) return log;
    if (filter === 'skipped' && log.includes('❌')) return log;
    return '';
  };

  return (
    <div className="app-container">
      <div className="app-card">
        <header className="app-header">
          <h1>GitLab Automation Tool</h1>
        </header>

        <div className="upload-section">
          <div className="button-container">
            <button className={`filter-button ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
              📋 All: {taskStats.total}
            </button>
            <button className={`filter-button success ${filter === 'success' ? 'active' : ''}`} onClick={() => setFilter('success')}>
              ✅ Success: {taskStats.success}
            </button>
            <button className={`filter-button warning ${filter === 'skipped' ? 'active' : ''}`} onClick={() => setFilter('skipped')}>
              ❌ Skipped: {taskStats.skipped}
            </button>

            <label className="file-label">
              <input type="file" accept=".xlsx" onChange={handleFileChange} className="file-input" />
              📁 Browse Excel File
            </label>

            <button onClick={loadAll} disabled={loadingAll} className={`upload-button ${loadingAll ? 'disabled' : ''}`}>
              {loadingAll ? 'Processing...' : '🚀 Upload All'}
            </button>

            <div className="custom-range">
              <input
                type="number"
                placeholder="Start"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="range-input"
              />
              <input
                type="number"
                placeholder="End"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="range-input"
              />
              <button onClick={loadCustomRange} disabled={loadingCustom} className={`upload-button ${loadingCustom ? 'disabled' : ''}`}>
                {loadingCustom ? 'Loading...' : `🔢 Upload ${customStart}-${customEnd}`}
              </button>
            </div>

            {(loadingAll || loadingCustom) && (
              <button onClick={stopProcessing} className="stop-button">
                🛑 Stop
              </button>
            )}

            <button onClick={resumeProcessing} className="resume-button">🔁 Resume</button>
            <button onClick={resetSession} className="reset-button">♻️ Reset</button>
          </div>
        </div>

        {fileName && <p className="file-name">Selected: {fileName}</p>}
        {error && <p className="error-msg">Error: {error}</p>}

        {tableData.length > 0 && (
          <div className="table-section">
            <h2>Structured Task Table</h2>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>GIT ID</th>
                    <th>Title</th>
                    <th>Assignee</th>
                    <th>Due Date</th>
                    <th>Milestone</th>
                    <th>Time Estimate</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map((task, idx) => (
                    <tr key={idx}>
                      <td>{task.git_id}</td>
                      <td>{task.title}</td>
                      <td>{getFilteredLog(task.assignee_log) && <span className={getStatusClass(task.assignee_log)}>{getFilteredLog(task.assignee_log)}</span>}</td>
                      <td>{getFilteredLog(task.due_date_log) && <span className={getStatusClass(task.due_date_log)}>{getFilteredLog(task.due_date_log)}</span>}</td>
                      <td>{getFilteredLog(task.milestone_log) && <span className={getStatusClass(task.milestone_log)}>{getFilteredLog(task.milestone_log)}</span>}</td>
                      <td>{getFilteredLog(task.time_estimate_log) && <span className={getStatusClass(task.time_estimate_log)}>{getFilteredLog(task.time_estimate_log)}</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

