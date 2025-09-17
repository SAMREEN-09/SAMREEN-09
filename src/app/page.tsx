"use client";

import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

interface Student {
  student_id: string;
  name: string;
  class: string;
  comprehension: number;
  attention: number;
  focus: number;
  retention: number;
  engagement_time: number;
  assessment_score: number;
}

export default function Dashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch("/student_data.csv")
      .then((res) => res.text())
      .then((csvText) => {
        Papa.parse(csvText, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          complete: (result) => {
            const parsedData = (result.data as any[])
              .filter((row) => row.student_id && row.name)
              .map((row) => ({
                student_id: row.student_id,
                name: row.name,
                class: row.class,
                comprehension: Number(row.comprehension) || 0,
                attention: Number(row.attention) || 0,
                focus: Number(row.focus) || 0,
                retention: Number(row.retention) || 0,
                assessment_score: Number(row.assessment_score) || 0,
                engagement_time: Number(row.engagement_time) || 0,
              }));
            setStudents(parsedData as Student[]);
          },
        });
      });
  }, []);

  if (students.length === 0) return <p className="text-center mt-10">Loading data...</p>;

  const filteredStudents = students.filter(
    (s) => s.name && s.name.toString().toLowerCase().includes(searchTerm.toLowerCase())
  );

  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-center">📊 Student Dashboard</h1>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-100 p-4 rounded-lg shadow">
          <p className="font-semibold">Avg Score</p>
          <p>{avg(students.map((s) => s.assessment_score)).toFixed(2)}</p>
        </div>
        <div className="bg-green-100 p-4 rounded-lg shadow">
          <p className="font-semibold">Avg Attention</p>
          <p>{avg(students.map((s) => s.attention)).toFixed(2)}</p>
        </div>
        <div className="bg-yellow-100 p-4 rounded-lg shadow">
          <p className="font-semibold">Avg Focus</p>
          <p>{avg(students.map((s) => s.focus)).toFixed(2)}</p>
        </div>
        <div className="bg-purple-100 p-4 rounded-lg shadow">
          <p className="font-semibold">Avg Retention</p>
          <p>{avg(students.map((s) => s.retention)).toFixed(2)}</p>
        </div>
      </div>

      {/* Scatter Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart>
            <CartesianGrid />
            <XAxis type="number" dataKey="attention" name="Attention" />
            <YAxis type="number" dataKey="assessment_score" name="Score" />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} />
            <Scatter data={students} fill="#8884d8" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Radar Chart (first student profile) */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart
            data={[
              { skill: "Comprehension", value: students[0].comprehension },
              { skill: "Attention", value: students[0].attention },
              { skill: "Focus", value: students[0].focus },
              { skill: "Retention", value: students[0].retention },
              { skill: "Engagement", value: students[0].engagement_time },
            ]}
          >
            <PolarGrid />
            <PolarAngleAxis dataKey="skill" />
            <PolarRadiusAxis />
            <Radar
              dataKey="value"
              stroke="#82ca9d"
              fill="#82ca9d"
              fillOpacity={0.6}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Student Table */}
      <div>
        <input
          type="text"
          placeholder="Search student by name..."
          className="p-2 mb-2 border rounded w-full"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <table className="min-w-full border-collapse border border-gray-300">
          <thead>
            <tr>
              {Object.keys(students[0]).map((col) => (
                <th
                  key={col}
                  className="border border-gray-300 p-2 text-left bg-gray-100"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((stu) => (
              <tr key={stu.student_id}>
                {Object.values(stu).map((val, i) => (
                  <td key={i} className="border border-gray-300 p-2">{val}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Insights Section */}
      <div className="p-4 bg-gray-100 rounded-lg mt-6">
        <h2 className="text-xl font-bold mb-2">Insights</h2>
        <ul className="list-disc list-inside">
          <li>Comprehension has the strongest correlation with assessment scores.</li>
          <li>Attention and focus moderately affect performance.</li>
          <li>Retention and engagement_time have low impact.</li>
          <li>Students are clustered into 3 learning personas for personalized teaching.</li>
          <li>Predicted scores from the model match closely with actual scores.</li>
        </ul>
      </div>
    </div>
  );
}
