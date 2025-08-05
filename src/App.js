import React, { useState, useEffect } from 'react';
import { generateClient } from 'aws-amplify/api';
import { createContent } from './graphql/mutations';
import { listContents } from './graphql/queries';
import './App.css';

const client = generateClient();

function App() {
  const [formData, setFormData] = useState({
    site: '',
    category: '',
    terms: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [allContent, setAllContent] = useState([]);

  // Helper to ensure site URL includes https://
  const fixUrl = (url) => {
    if (!url) return '';
    return url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
  };

  // Load stored content from backend
  useEffect(() => {
    async function fetchContent() {
      try {
        const result = await client.graphql({ query: listContents });
        setAllContent(result.data.listContents.items);
      } catch (err) {
        console.error('Error fetching content:', err);
      }
    }
    fetchContent();
  }, [submitted]); // re-fetch on submit

  // Handle form change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await client.graphql({
        query: createContent,
        variables: { input: formData },
      });
      setSubmitted(true);
      setFormData({ site: '', category: '', terms: '' });
    } catch (error) {
      console.error('Error saving content:', error);
    }
  };

  return (
    <div className="App" style={{ padding: '2rem' }}>
      <h1>Frodo Union Content Submission</h1>
      <form onSubmit={handleSubmit} style={{ marginBottom: '2rem' }}>
        <div>
          <label>Site:</label>
          <input
            type="text"
            name="site"
            value={formData.site}
            onChange={handleChange}
            required
            placeholder="example.com or https://example.com"
          />
        </div>
        <div>
          <label>Category:</label>
          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Terms:</label>
          <textarea
            name="terms"
            value={formData.terms}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit">Save Content</button>
      </form>

      {submitted && <p style={{ color: 'green' }}>✅ Content saved successfully!</p>}

      <h2>📋 Stored Content</h2>
      {allContent.length === 0 ? (
        <p>No content found.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th>Site</th>
              <th>Category</th>
              <th>Terms</th>
            </tr>
          </thead>
          <tbody>
            {allContent.map((item) => (
              <tr key={item.id}>
                <td>
                  <a href={fixUrl(item.site)} target="_blank" rel="noopener noreferrer">
                    {item.site}
                  </a>
                </td>
                <td>{item.category}</td>
                <td>{item.terms}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
	
