import React, { useState, useEffect } from "react";

export default function DocGen() {
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [generatedDocLink, setGeneratedDocLink] = useState("");

  // State to manage the form inputs
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const GET_TEMPLATE_API_ENDPOINT =
    "https://9554pkxpne.execute-api.eu-west-1.amazonaws.com/dev/";

  const GENERATE_DOC_API_ENDPOINT =
    "https://9iq9va3vw5.execute-api.eu-west-1.amazonaws.com/dev";

  useEffect(() => {
    // Define an async function to fetch the data from the API.
    const fetchFiles = async () => {
      try {
        const response = await fetch(GET_TEMPLATE_API_ENDPOINT);

        // Check if the response is successful.
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        // The API Gateway response body is a JSON string, so we need to parse it twice.
        const apiResponse = await response.json();
        const data = JSON.parse(apiResponse.body);

        // Assuming the Lambda function returns an object with a 'files' key.
        setFiles(data.files);
        // Set the default selected template to the first file in the list, if available.
        if (data.files && data.files.length > 0) {
          setSelectedTemplate(data.files[0]);
        }
      } catch (e) {
        // Catch and handle any errors during the fetch process.
        setError(e.message);
        console.error("Failed to fetch files:", e);
      } finally {
        // Set loading to false once the fetch is complete, regardless of success or failure.
        setIsLoading(false);
      }
    };

    // Call the fetch function when the component mounts.
    fetchFiles();
  }, []); // The empty dependency array ensures this effect runs only once.

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setModalMessage("Generating document...");
    setShowModal(true);

    try {
      const response = await fetch(GENERATE_DOC_API_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          template: selectedTemplate,
          firstName,
          lastName,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      setModalMessage(
        `Document successfully generated! Result: ${JSON.stringify(result)}`
      );
      const location = JSON.parse(result.body).location;

      setGeneratedDocLink(location);
    } catch (e) {
      console.error("Failed to generate document:", e);
      setModalMessage(`Error generating document: ${e.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Conditional rendering for the custom modal
  const renderModal = () => {
    if (!showModal) {
      return null;
    }
    return (
      <div className="">
        <div className="">
          <div className="">
            <h3 className="">Form Submitted</h3>
            <div className="mt-2 px-7 py-3">
              <p className="text-lg text-gray-500">{modalMessage}</p>
            </div>
            <div className="mt-4">
              <button onClick={() => setShowModal(false)} className="">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Conditional rendering for the main application content.
  if (isLoading) {
    return (
      <div className="">
        <div className="">Loading files...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="">
        <div className="">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="">
      {renderModal()}
      <div className="">
        <h1 className="">Generate Document</h1>
        {generatedDocLink ? (
          <a target="_blank" href={generatedDocLink}>
            <h2>Link to document</h2>
          </a>
        ) : (
          <p>No document yet!</p>
        )}
        {files.length > 0 ? (
          <form onSubmit={handleSubmit} className="">
            <div>
              <label htmlFor="template-select" className="">
                Select a Template
              </label>
              <select
                id="template-select"
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                className=""
              >
                {files.map((file, index) => (
                  <option key={index} value={file}>
                    {file}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="first-name" className="">
                First Name
              </label>
              <input
                id="first-name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Enter first name"
                className=""
              />
            </div>

            <div>
              <label htmlFor="lastName" className="">
                Last Name
              </label>
              <input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Enter last name"
                className=""
              />
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className={
                isGenerating
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }
            >
              {isGenerating ? "Generating..." : "Generate"}
            </button>
          </form>
        ) : (
          <div className="">No files found in the bucket.</div>
        )}
      </div>
    </div>
  );
}
