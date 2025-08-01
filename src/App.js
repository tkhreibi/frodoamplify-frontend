import React, { useState } from 'react';
import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/api';
import awsExports from './aws-exports';
import { createContent } from './graphql/mutations';

Amplify.configure(awsExports);
const client = generateClient();

function App() {
  const [form, setForm] = useState({
    site: '',
    category: '',
    terms: '',
  });
  const [createdContent, setCreatedContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCreatedContent(null);

    if (!form.site) {
      setError('Site URL is required');
      return;
    }

    setLoading(true);

    try {
      const termsArray = form.terms
        .split(',')
        .map((term) => term.trim())
        .filter((term) => term.length > 0);

      const variables = {
        input: {
          site: form.site,
          category: form.category,
          terms: termsArray,
        },
      };

      const result = await client.graphql({
        query: createContent,
        variables,
      });

      setCreatedContent(result.data.createContent);
      setForm({ site: '', category: '', terms: '' });
    } catch (err) {
      setError('Failed to create content: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: 'auto', padding: 20 }}>
      <h1>Frodo Content Manager</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Site URL (required):</label><br />
          <input
            type="url"
            name="site"
            value={form.site}
            onChange={handleChange}
            placeholder="https://example.com"
            required
            style={{ width: '100%', padding: 8, marginBottom: 10 }}
          />
        </div>

        <div>
          <label>Category:</label><br />
          <input
            type="text"
            name="category"
            value={form.category}
            onChange={handleChange}
            placeholder="E-commerce, Blog, etc."
            style={{ width: '100%', padding: 8, marginBottom: 10 }}
          />
        </div>

        <div>
          <label>Terms (comma separated):</label><br />
          <input
            type="text"
            name="terms"
            value={form.terms}
            onChange={handleChange}
            placeholder="term1, term2, term3"
            style={{ width: '100%', padding: 8, marginBottom: 10 }}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Content'}
        </button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {createdContent && (
        <div style={{ marginTop: 20, padding: 10, border: '1px solid #ccc' }}>
          <h2>Content Created Successfully</h2>
          <p><strong>ID:</strong> {createdContent.id}</p>
          <p>
            <strong>Site:</strong>{' '}
            <a href={createdContent.site} target="_blank" rel="noopener noreferrer">
              {createdContent.site}
            </a>
          </p>
          <p><strong>Category:</strong> {createdContent.category}</p>
          <p><strong>Terms:</strong> {createdContent.terms.join(', ')}</p>
        </div>
      )}
    </div>
  );
}

export default App;
	
