import { useState, useEffect } from 'react';
import './App.css';
import {
  Box, Button, CircularProgress, Container, FormControl, InputLabel, MenuItem,
  Select, TextField, Typography, Dialog, DialogTitle, DialogContent
} from '@mui/material';
import axios from 'axios';

function App() {
  const [emailContent, setEmailContent] = useState('');
  const [tone, setTone] = useState('');
  const [generatedReply, setGeneratedReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState([]);

  // Fetch history when dialog opens
  const loadHistory = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/email/history");
      setHistory(response.data);
      
    } catch (err) {
      console.error("Error loading history", err);
    }
  };

  // DELETE ALL HISTORY
  const handleDeleteAll = async () => {
    try {
      await axios.delete("http://localhost:8080/api/email/history/delete_all");
      loadHistory(); // refresh list
    } catch (err) {
      console.error("Error deleting all history", err);
    }
  };

  // DELETE SINGLE ITEM
  const handleDeleteOne = async (id) => {
    try {
      await axios.delete(`http://localhost:8080/api/email/history/${id}`);
      loadHistory();
    } catch (err) {
      console.error("Error deleting history item", err);
    }
  };


  const handleOpenHistory = () => {
    setHistoryOpen(true);
    loadHistory();
  };

  const handleCloseHistory = () => {
    setHistoryOpen(false);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post("http://localhost:8080/api/email/generate", {
        emailContent,
        tone
      });
      setGeneratedReply(
        typeof response.data === 'string'
          ? response.data
          : JSON.stringify(response.data)
      );
    } catch (error) {
      setError('Failed to generate email reply. Please try again');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant='h3' component="h1" gutterBottom>
        Email Reply Generator
      </Typography>

      {/* FORM SECTION */}
      <Box sx={{ mx: 3 }}>
        <TextField
          fullWidth
          multiline
          rows={6}
          variant='outlined'
          label="Original Email Content"
          value={emailContent || ''}
          onChange={(e) => setEmailContent(e.target.value)}
          sx={{ mb: 2 }}
        />

        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Tone (Optional)</InputLabel>
          <Select
            value={tone || ''}
            label={"Tone (Optional)"}
            onChange={(e) => setTone(e.target.value)}
          >
            <MenuItem value="">None</MenuItem>
            <MenuItem value="professional">Professional</MenuItem>
            <MenuItem value="casual">Casual</MenuItem>
            <MenuItem value="friendly">Friendly</MenuItem>
          </Select>
        </FormControl>

        <Button
          variant='contained'
          onClick={handleSubmit}
          disabled={!emailContent || loading}
          fullWidth
        >
          {loading ? <CircularProgress size={24} /> : "Generate Reply"}
        </Button>

        {/* VIEW HISTORY BUTTON */}
        <Button
          variant='outlined'
          sx={{ mt: 2 }}
          fullWidth
          onClick={handleOpenHistory}
        >
          View Response History
        </Button>
      </Box>

      {/* ERROR MESSAGE */}
      {error && (
        <Typography color='error' sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      {/* GENERATED REPLY SECTION */}
      {generatedReply && (
        <Box sx={{ mt: 3 }}>
          <Typography variant='h6' gutterBottom>
            Generated Reply:
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={6}
            variant='outlined'
            value={generatedReply || ''}
            inputProps={{ readOnly: true }}
          />

          <Button
            variant='outlined'
            sx={{ mt: 2 }}
            onClick={() => navigator.clipboard.writeText(generatedReply)}
          >
            Copy to Clipboard
          </Button>
        </Box>
      )}

      {/* ========================== HISTORY MODAL ============================= */}
      <Dialog open={historyOpen} onClose={handleCloseHistory} fullWidth maxWidth="md">
        <DialogTitle sx={{ fontWeight: 800, fontSize: "1.8rem", textAlign: "center" }}>
          Email Response History
        </DialogTitle>
        {/* DELETE ALL BUTTON */}
        <Box sx={{ display: "flex", justifyContent: "center", mb: 1 }}>
          <Button className='delete all'
            variant="contained"
            onClick={handleDeleteAll}
             sx={{
    backgroundColor: "#dc2626",  
    "&:hover": { backgroundColor: "#b91c1c" }
  }}
          >
            Delete All History
          </Button>
        </Box>

       <DialogContent dividers sx={{ maxHeight: '70vh' }}>
  {history.length === 0 ? (
    <Typography sx={{ textAlign: "center", my: 3 }}>
      No history found.
    </Typography>
  ) : (
    history.map((item) => (
      <Box
        key={item.id}
        sx={{
          mb: 3,
          p: 3,
          borderRadius: 3,
          background: "linear-gradient(135deg, #f0f9ff, #e0f2fe)",
          border: "2px solid #bae6fd",
          boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
        }}
      >
        <Typography sx={{ fontWeight: 700, color: "#1e293b" }}>
          Original Email:
        </Typography>
        <Typography sx={{ whiteSpace: "pre-wrap", mb: 2 }}>
          {item.emailContent}
        </Typography>

        <Typography sx={{ fontWeight: 700 }}>Tone:</Typography>
        <Typography sx={{ mb: 2 }}>{item.tone || "None"}</Typography>

        <Typography sx={{ fontWeight: 700 }}>Generated Reply:</Typography>
        <Typography sx={{ whiteSpace: "pre-wrap", mb: 2 }}>
          {item.generatedReply}
        </Typography>

        <Typography sx={{ fontSize: "0.85rem", color: "#475569", mb: 2 }}>
          Generated On: {new Date(item.createdAt).toLocaleString()}
        </Typography>

        {/* DELETE SINGLE ITEM BUTTON */}
        <Button 
          className='delete single'
          variant="outlined" 
          fullWidth
          onClick={() => handleDeleteOne(item.id)}
          sx={{
    borderColor: "#dc2626",
    color: "#dc2626",
    "&:hover": {
      borderColor: "#b91c1c",
      backgroundColor: "rgba(220,38,38,0.1)"
    }
  }}
        >
          Delete This Entry
        </Button>
      </Box>
    ))
  )}
</DialogContent>
      </Dialog>
      {/* ====================================================================== */}
    </Container>
  );
}

export default App;
