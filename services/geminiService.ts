import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// Initialize the API client using the environment variable as per rules
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeLogs = async (logContent: string): Promise<AnalysisResult> => {
  const modelName = "gemini-2.5-flash"; // Using Flash for speed and efficiency with large text
  
  const prompt = `
    คุณเป็นผู้เชี่ยวชาญด้าน Network Engineer ระดับสูง หน้าที่ของคุณคือวิเคราะห์ Log Files ของอุปกรณ์เครือข่าย (Router, Switch, Firewall, etc.)
    
    ข้อมูล Log ที่ต้องวิเคราะห์:
    ${logContent}

    กรุณาวิเคราะห์และส่งคืนผลลัพธ์เป็น JSON ตามโครงสร้างที่กำหนดเท่านั้น โดยต้องครอบคลุมหัวข้อต่อไปนี้:
    1. สรุปเหตุการณ์สำคัญ (Summary)
    2. ใครทำอะไร (Actors: IP/MAC/User และสิ่งที่ทำ)
    3. สถานะพอร์ต (Ports: Interface, Status (UP/DOWN/FLAPPING), Reason)
    4. ความผิดปกติ (Anomalies: เช่น Login failed, DHCP flooding, STP change, High CPU) พร้อมระบุระดับความรุนแรง
    5. คำแนะนำในการแก้ไข (Recommendations)
    6. ความเสี่ยงในอนาคต (Risks)
    7. จำนวนเหตุการณ์ทั้งหมดที่พบ (rawEventsProcessed - ประมาณการ)

    ตอบเป็นภาษาไทยในส่วนของข้อความอธิบาย แต่ค่า Enums ให้ใช้ภาษาอังกฤษตาม Schema
  `;

  const response = await ai.models.generateContent({
    model: modelName,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING, description: "บทสรุปภาพรวมของเหตุการณ์ที่เกิดขึ้นใน Log" },
          actors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                identity: { type: Type.STRING, description: "IP Address, MAC Address หรือ Username" },
                action: { type: Type.STRING, description: "การกระทำที่ทำ" },
                count: { type: Type.INTEGER, description: "จำนวนครั้งที่ตรวจพบ" }
              }
            }
          },
          ports: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                interface: { type: Type.STRING, description: "ชื่อ Port หรือ Interface" },
                status: { type: Type.STRING, enum: ["UP", "DOWN", "FLAPPING", "UNKNOWN"] },
                reason: { type: Type.STRING, description: "เหตุผลที่เป็นไปได้ของสถานะ" }
              }
            }
          },
          anomalies: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: "ประเภทความผิดปกติ เช่น Auth Fail, Flood" },
                description: { type: Type.STRING, description: "รายละเอียดเหตุการณ์" },
                severity: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] },
                timestamp: { type: Type.STRING, description: "เวลาที่เกิดเหตุ (ถ้ามี)" }
              }
            }
          },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "รายการคำแนะนำในการแก้ไขปัญหา"
          },
          risks: { type: Type.STRING, description: "การประเมินความเสี่ยงหรือผลกระทบที่อาจเกิดขึ้นในอนาคต" },
          rawEventsProcessed: { type: Type.INTEGER, description: "จำนวนบรรทัดหรือเหตุการณ์ที่วิเคราะห์" }
        },
        required: ["summary", "actors", "ports", "anomalies", "recommendations", "risks", "rawEventsProcessed"]
      }
    }
  });

  if (!response.text) {
    throw new Error("ไม่สามารถวิเคราะห์ข้อมูลได้ กรุณาลองใหม่อีกครั้ง");
  }

  try {
    return JSON.parse(response.text) as AnalysisResult;
  } catch (e) {
    console.error("Failed to parse JSON response", e);
    throw new Error("รูปแบบข้อมูลที่ได้รับจาก AI ไม่ถูกต้อง");
  }
};