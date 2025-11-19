import React, { useState, useRef } from 'react';
import { analyzeLogs } from './services/geminiService';
import { AnalysisResult, AnalysisState, Severity } from './types';
import { SeverityPieChart, ActorBarChart } from './components/DashboardCharts';
import { StatusCard } from './components/StatusCard';
import { 
  Activity, AlertTriangle, ShieldAlert, Network, 
  Server, FileText, Search, CheckCircle, XCircle, 
  HelpCircle, RefreshCw, UploadCloud 
} from 'lucide-react';

const SAMPLE_LOG = `Mar 15 10:22:13 Switch-Core-01 %LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to down
Mar 15 10:22:15 Switch-Core-01 %LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to up
Mar 15 10:22:16 Switch-Core-01 %LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to down
Mar 15 10:23:45 Firewall-Edge %SEC-4-LOGIN_FAIL: Login failed for user 'admin' from 192.168.1.50 via SSH
Mar 15 10:23:48 Firewall-Edge %SEC-4-LOGIN_FAIL: Login failed for user 'admin' from 192.168.1.50 via SSH
Mar 15 10:23:52 Firewall-Edge %SEC-4-LOGIN_FAIL: Login failed for user 'admin' from 192.168.1.50 via SSH
Mar 15 10:25:00 Router-Gateway %DHCP-4-CONFLICT: DHCP address conflict: 192.168.10.100 with 001a.2b3c.4d5e
Mar 15 10:30:11 Switch-Core-01 %SPANTREE-2-ROOTGUARD_BLOCK: Root guard blocked port GigabitEthernet0/24 on VLAN 10`;

const App: React.FC = () => {
  const [logInput, setLogInput] = useState<string>('');
  const [state, setState] = useState<AnalysisState>({
    isLoading: false,
    result: null,
    error: null
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (!logInput.trim()) {
      setState(prev => ({ ...prev, error: "กรุณาป้อนข้อมูล Log ก่อนเริ่มวิเคราะห์" }));
      return;
    }

    setState({ isLoading: true, result: null, error: null });

    try {
      const result = await analyzeLogs(logInput);
      setState({ isLoading: false, result, error: null });
    } catch (error: any) {
      setState({ 
        isLoading: false, 
        result: null, 
        error: error.message || "เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI" 
      });
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setLogInput(content);
    };
    reader.readAsText(file);
  };

  const handleUseSample = () => {
    setLogInput(SAMPLE_LOG);
  };

  const getSeverityColor = (severity: Severity) => {
    switch (severity) {
      case Severity.CRITICAL: return 'bg-red-100 text-red-800 border-red-200';
      case Severity.HIGH: return 'bg-orange-100 text-orange-800 border-orange-200';
      case Severity.MEDIUM: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case Severity.LOW: return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPortStatusIcon = (status: string) => {
    switch (status) {
      case 'UP': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'DOWN': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'FLAPPING': return <RefreshCw className="w-5 h-5 text-orange-500 animate-spin-slow" />;
      default: return <HelpCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <Activity className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">NetLog Sentinel</h1>
                <p className="text-xs text-slate-500">AI-Powered Network Analysis</p>
              </div>
            </div>
            <a 
              href="#" 
              className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
              onClick={(e) => e.preventDefault()} // Just a placeholder link
            >
              Documentation
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Input Section */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-500" />
              นำเข้าข้อมูล Log
            </h2>
            <div className="flex gap-2">
              <button 
                onClick={handleUseSample}
                className="px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-md border border-transparent transition-colors"
              >
                ใช้ตัวอย่าง Log
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 text-sm text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md border border-indigo-200 transition-colors flex items-center gap-2"
              >
                <UploadCloud className="w-4 h-4" />
                อัปโหลดไฟล์
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".txt,.log" 
                onChange={handleFileUpload}
              />
            </div>
          </div>
          
          <div className="relative">
            <textarea
              className="w-full h-48 p-4 bg-slate-900 text-green-400 font-mono text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-y"
              placeholder="วาง Log ของคุณที่นี่... (เช่น Syslog จาก Cisco, Mikrotik, Firewall)"
              value={logInput}
              onChange={(e) => setLogInput(e.target.value)}
            ></textarea>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleAnalyze}
              disabled={state.isLoading}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-white font-medium shadow-md transition-all 
                ${state.isLoading 
                  ? 'bg-slate-400 cursor-not-allowed' 
                  : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg active:transform active:scale-95'}`}
            >
              {state.isLoading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  กำลังวิเคราะห์...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  เริ่มวิเคราะห์
                </>
              )}
            </button>
          </div>
          
          {state.error && (
            <div className="mt-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-md flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <p>{state.error}</p>
            </div>
          )}
        </section>

        {/* Results Section */}
        {state.result && (
          <div className="animate-fade-in space-y-6">
            
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatusCard 
                title="เหตุการณ์ทั้งหมด" 
                value={state.result.rawEventsProcessed} 
                icon={FileText} 
                colorClass="bg-blue-500 text-blue-500" 
              />
              <StatusCard 
                title="ความผิดปกติ" 
                value={state.result.anomalies.length} 
                icon={AlertTriangle} 
                colorClass="bg-orange-500 text-orange-500" 
                subtext="พบปัญหาที่ต้องตรวจสอบ"
              />
              <StatusCard 
                title="อุปกรณ์/ผู้ใช้" 
                value={state.result.actors.length} 
                icon={Network} 
                colorClass="bg-indigo-500 text-indigo-500" 
                subtext="Active IPs/Users"
              />
              <StatusCard 
                title="พอร์ตที่มีปัญหา" 
                value={state.result.ports.filter(p => p.status !== 'UP').length} 
                icon={Server} 
                colorClass="bg-red-500 text-red-500" 
                subtext="Down หรือ Flapping"
              />
            </div>

            {/* Dashboard Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold mb-4 text-slate-800">สัดส่วนความรุนแรงของปัญหา</h3>
                <SeverityPieChart data={state.result} />
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold mb-4 text-slate-800">ผู้ใช้งาน/อุปกรณ์ที่มีกิจกรรมสูงสุด</h3>
                <ActorBarChart data={state.result} />
              </div>
            </div>

            {/* Detailed Report */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-indigo-600" />
                  รายงานผลการวิเคราะห์เชิงลึก
                </h3>
              </div>
              
              <div className="p-6 space-y-8">
                
                {/* Summary Text */}
                <div className="prose max-w-none">
                  <h4 className="text-md font-bold text-slate-700 border-l-4 border-indigo-500 pl-3 mb-2">🔍 สรุปเหตุการณ์สำคัญ</h4>
                  <p className="text-slate-600 bg-indigo-50 p-4 rounded-lg">{state.result.summary}</p>
                </div>

                {/* Anomalies Table */}
                <div>
                  <h4 className="text-md font-bold text-slate-700 border-l-4 border-orange-500 pl-3 mb-3">⚠️ ความผิดปกติที่ตรวจพบ</h4>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">ระดับ</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">ประเภท</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">รายละเอียด</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">เวลา</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-200">
                        {state.result.anomalies.map((item, idx) => (
                          <tr key={idx}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getSeverityColor(item.severity)}`}>
                                {item.severity}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{item.type}</td>
                            <td className="px-6 py-4 text-sm text-slate-500">{item.description}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.timestamp || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Port Status */}
                {state.result.ports.length > 0 && (
                  <div>
                    <h4 className="text-md font-bold text-slate-700 border-l-4 border-blue-500 pl-3 mb-3">🔌 สถานะพอร์ต</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {state.result.ports.map((port, idx) => (
                        <div key={idx} className="border border-slate-200 rounded-lg p-4 flex items-start gap-3 hover:shadow-md transition-shadow">
                          <div className="mt-1">{getPortStatusIcon(port.status)}</div>
                          <div>
                            <p className="font-semibold text-sm text-slate-900">{port.interface}</p>
                            <p className={`text-xs font-bold ${port.status === 'UP' ? 'text-green-600' : 'text-red-600'}`}>{port.status}</p>
                            <p className="text-xs text-slate-500 mt-1">{port.reason}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommendations & Risks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-5">
                    <h4 className="text-md font-bold text-green-800 mb-3 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5" />
                      🛠 คำแนะนำในการแก้ไข
                    </h4>
                    <ul className="space-y-2">
                      {state.result.recommendations.map((rec, idx) => (
                        <li key={idx} className="text-sm text-green-800 flex items-start gap-2">
                          <span className="mt-1.5 w-1.5 h-1.5 bg-green-600 rounded-full flex-shrink-0"></span>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-red-50 border border-red-200 rounded-lg p-5">
                    <h4 className="text-md font-bold text-red-800 mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      🧩 ความเสี่ยงและผลกระทบ
                    </h4>
                    <p className="text-sm text-red-800 leading-relaxed">
                      {state.result.risks}
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;