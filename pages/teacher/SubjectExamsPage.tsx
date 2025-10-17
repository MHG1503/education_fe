import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Input from "../../components/Input";
import MathEditor from "../../components/MathEditor";

// For MathJax typesetting
declare global {
  interface MathJaxStatic {
    /**
     * MathJax v3: typesetPromise can optionally accept an array of elements (or null)
     * and returns a Promise that resolves when typesetting is complete.
     */
    typesetPromise?: (elements?: Element[] | null) => Promise<void>;
    /**
     * Synchronous typeset (if available).
     */
    typeset?: (elements?: Element[] | null) => void;
  }

  interface Window {
    MathJax?: MathJaxStatic;
  }
}

// Define interfaces for our data structure
interface Question {
  id: number;
  text: string;
}

interface QuestionGroup {
  topic: string;
  questions: Question[];
}

interface SubjectData {
  name: string;
  groups: QuestionGroup[];
}

// Mock data
const initialDummyData: Record<string, SubjectData> = {
  "toan-hoc": {
    name: "Toán học",
    groups: [
      {
        topic: "Chương 1: Hàm số lượng giác và phương trình lượng giác",
        questions: [
          {
            id: 1,
            text: "Tìm tập xác định của hàm số \\( y = \\tan(x) \\).",
          },
          {
            id: 2,
            text: "Giải phương trình \\( \\sin(2x) = \\frac{1}{2} \\).",
          },
          {
            id: 3,
            text: "Tìm giá trị lớn nhất và nhỏ nhất của hàm số \\( y = 3\\sin(x) - 4\\cos(x) + 1 \\).",
          },
          {
            id: 10,
            text: "Cho dãy số \\( u_n \\) biết \\( u_1 = 3 \\), \\( u_{n+1} = 3u_n \\). Tìm số hạng tổng quát.",
          },
        ],
      },
      {
        topic: "Chương 2: Dãy số, cấp số cộng và cấp số nhân",
        questions: [
          {
            id: 11,
            text: "Tìm công sai của cấp số cộng \\( (u_n) \\) biết \\( u_1 = 3 \\) và \\( u_8 = 24 \\).",
          },
        ],
      },
    ],
  },
  "vat-ly": {
    name: "Vật Lý",
    groups: [
      {
        topic: "Chương 2: Dao động cơ",
        questions: [
          {
            id: 4,
            text: "Một vật dao động điều hòa với phương trình \\( x = 5\\cos(4\\pi t + \\frac{\\pi}{2}) \\) cm. Tần số góc của dao động là bao nhiêu?",
          },
          {
            id: 5,
            text: "Con lắc lò xo có độ cứng \\( k = 100 \\) N/m, vật nặng \\( m = 100 \\)g. Chu kì dao động của con lắc là bao nhiêu?",
          },
        ],
      },
    ],
  },
  "hoa-hoc": {
    name: "Hóa học",
    groups: [
      {
        topic: "Chương 3: Sự điện li",
        questions: [{ id: 6, text: "Chất nào sau đây là chất điện li mạnh?" }],
      },
    ],
  },
  "sinh-hoc": {
    name: "Sinh học",
    groups: [],
  },
  "tieng-anh": {
    name: "Tiếng Anh",
    groups: [],
  },
  "lich-su-dia-ly": {
    name: "Lịch sử & Địa lý",
    groups: [],
  },
};

const SubjectExamsPage: React.FC = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const [questionsData, setQuestionsData] = useState(initialDummyData);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // New question form state
  const [newQuestionTopic, setNewQuestionTopic] = useState("");
  const [newQuestionText, setNewQuestionText] = useState("");
  const [newOptions, setNewOptions] = useState([
    { text: "" },
    { text: "" },
    { text: "" },
    { text: "" },
  ]);
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState<number | null>(
    null
  );

  const subjectData = subjectId
    ? questionsData[subjectId] || { name: "Môn học không tồn tại", groups: [] }
    : { name: "Môn học không hợp lệ", groups: [] };

  useEffect(() => {
    if (window.MathJax && typeof window.MathJax.typesetPromise === "function") {
      window.MathJax.typesetPromise();
    }
  }, [questionsData, subjectId]); // Re-run when data changes

  const handleOptionChange = (index: number, value: string) => {
    const updatedOptions = [...newOptions];
    updatedOptions[index].text = value;
    setNewOptions(updatedOptions);
  };

  const resetForm = () => {
    setNewQuestionTopic(subjectData.groups[0]?.topic || "");
    setNewQuestionText("");
    setNewOptions([{ text: "" }, { text: "" }, { text: "" }, { text: "" }]);
    setCorrectAnswerIndex(null);
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newQuestionTopic ||
      !newQuestionText ||
      newOptions.some((o) => !o.text) ||
      correctAnswerIndex === null
    ) {
      alert("Vui lòng điền đầy đủ thông tin!");
      return;
    }

    const newQuestion: Question = {
      id: Date.now(),
      text: newQuestionText,
    };

    setQuestionsData((prevData) => {
      const updatedData = JSON.parse(JSON.stringify(prevData));
      const subject = updatedData[subjectId!];
      const group = subject.groups.find(
        (g: QuestionGroup) => g.topic === newQuestionTopic
      );

      if (group) {
        group.questions.push(newQuestion);
      } else {
        subject.groups.push({
          topic: newQuestionTopic,
          questions: [newQuestion],
        });
      }
      return updatedData;
    });

    resetForm();
    setShowCreateForm(false);
  };

  useEffect(() => {
    if (showCreateForm && subjectData.groups.length > 0) {
      setNewQuestionTopic(subjectData.groups[0].topic);
    } else if (showCreateForm) {
      setNewQuestionTopic("Chủ đề mới"); // Fallback
    }
  }, [showCreateForm, subjectData.groups]);

  return (
    <div className="space-y-6">
      <div className="text-sm text-slate-500">
        <Link to="/teacher/exams" className="hover:underline">
          Ngân hàng đề
        </Link>
        <span className="mx-2">/</span>
        <span>{subjectData.name}</span>
      </div>

      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <h2 className="text-3xl font-bold text-slate-800">
          Ngân hàng câu hỏi - {subjectData.name}
        </h2>
        <Button onClick={() => setShowCreateForm((prev) => !prev)}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 mr-2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
          </svg>
          {showCreateForm ? "Đóng" : "Tạo câu hỏi mới"}
        </Button>
      </div>

      {showCreateForm && (
        <Card className="bg-slate-50 border border-slate-200 transition-all duration-300">
          <form onSubmit={handleCreateQuestion}>
            <h3 className="text-xl font-bold text-slate-800 mb-4 border-b pb-3">
              Tạo câu hỏi mới
            </h3>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="topic-select"
                  className="block text-sm font-medium text-slate-600 mb-1"
                >
                  Chủ đề / Chương
                </label>
                <select
                  id="topic-select"
                  value={newQuestionTopic}
                  onChange={(e) => setNewQuestionTopic(e.target.value)}
                  className="block w-full shadow-sm text-sm focus:ring-1 transition px-3 py-2 border rounded-md bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:ring-sky-500"
                >
                  {subjectData.groups.map((g) => (
                    <option key={g.topic} value={g.topic}>
                      {g.topic}
                    </option>
                  ))}
                </select>
                {/* In a real app, you could add an input here to create a new topic */}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Nội dung câu hỏi
                </label>
                <MathEditor
                  value={newQuestionText}
                  onChange={setNewQuestionText}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">
                  Các đáp án (Chọn để đánh dấu đáp án đúng)
                </label>
                <div className="space-y-3">
                  {["A", "B", "C", "D"].map((label, index) => (
                    <div
                      key={index}
                      className={`flex items-center gap-3 p-2 rounded-md transition-colors ${
                        correctAnswerIndex === index ? "bg-green-100" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="correct-answer"
                        checked={correctAnswerIndex === index}
                        onChange={() => setCorrectAnswerIndex(index)}
                        className="h-5 w-5 text-sky-600 focus:ring-sky-500 flex-shrink-0 cursor-pointer"
                      />
                      <span className="font-semibold text-slate-700">
                        {label}.
                      </span>
                      <div className="flex-grow">
                        <MathEditor
                          value={newOptions[index].text}
                          onChange={(val) => handleOptionChange(index, val)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
              <Button
                type="button"
                variant="light"
                onClick={() => {
                  setShowCreateForm(false);
                  resetForm();
                }}
              >
                Hủy
              </Button>
              <Button type="submit" variant="success">
                Lưu câu hỏi
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <div className="flex items-end gap-4">
          <div className="flex-grow">
            <Input
              id="search"
              label="Tìm kiếm câu hỏi"
              placeholder="Nhập nội dung..."
            />
          </div>
          <Button className="justify-center">Lọc</Button>
        </div>
      </Card>

      <div className="space-y-6">
        {subjectData.groups.map((group, index) => (
          <Card key={index}>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              {group.topic}
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              {group.questions.length} câu hỏi
            </p>
            <div className="space-y-3">
              {group.questions.map((q: Question) => (
                <div
                  key={q.id}
                  className="flex items-start justify-between p-3 border-t"
                >
                  <div className="text-slate-800 flex-1">{q.text}</div>
                  <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                    <button className="text-slate-500 hover:text-sky-600 p-1.5 rounded-md hover:bg-slate-100">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                        />
                      </svg>
                    </button>
                    <button className="text-slate-500 hover:text-red-600 p-1.5 rounded-md hover:bg-slate-100">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
        {subjectData.groups.length === 0 && (
          <Card>
            <div className="text-center text-slate-500 py-8">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="mx-auto h-12 w-12 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                />
              </svg>
              <h3 className="mt-2 text-lg font-medium text-slate-800">
                Chưa có câu hỏi nào
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Hãy bắt đầu bằng cách nhấn nút "Tạo câu hỏi mới".
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default SubjectExamsPage;
