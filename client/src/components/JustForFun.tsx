import { api } from '@/utils/axios';
import { useState, useEffect } from 'react';

export default function JustForFun() {
  const [funData, setFunData] = useState<any>(null);
  const [inputValue, setInputValue] = useState("");
  
  function postFunData(data: any) {
    api.post("/fun", data)
      .then(response => {
        console.log("Fun data posted:", response.data);
      })
      .catch(error => {
        console.error("Error posting fun data:", error);
      });
  }

  function fetchFunData() {
    api.get("/fun")
      .then(response => {
        setFunData(response.data);
      })
      .catch(error => {
        console.error("Error fetching fun data:", error);
      });
  }

  useEffect(() => {
    fetchFunData();
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-center mt-10">Just For Fun Component</h1>
      {funData && (
        <p className="text-center mt-2 text-sm text-gray-600">
          Data: {JSON.stringify(funData)}
        </p>
      )}
      <input 
        type="text" 
        placeholder="Type something fun..." 
        className="mt-4 p-2 border rounded w-full max-w-md mx-auto block" 
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
      />
      <button 
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 block mx-auto" 
        onClick={() => {
          alert(`You entered: ${inputValue}`);
          postFunData({ text: inputValue });
        }}
      >
        Submit
      </button>
    </div>
  );
}