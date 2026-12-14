// App.js
// Main entry point of the application.
// Sets up the UI layout, manages global state (image, audio), and initializes hand detection logic.

import React, { useRef, useState } from "react";
import { ThemeProvider, Container, CssBaseline } from "@mui/material"; // Material UI components for styling
import {
  Box,
  Grid,
  Slider,
  FormControl,
  FormLabel,
  Typography,
} from "@mui/material";

import Header from "./components/Header"; // Top header of the app
import Footer from "./components/MyFooter";
import Controls from "./components/Controls"; // Controls for uploading image and starting audio
import CanvasDisplay from "./components/CanvasDisplay"; // Canvas to display webcam and hand landmarks
import useHandDetection from "./hooks/useHandDetection"; // Custom hook to handle hand tracking
import theme from "./theme"; // Custom Material UI theme

function App() {
  // References for webcam and canvas elements
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);

  const [pitchAdvisor, setPitchAdvisor] = useState(2);
  const [pitchAddon, setPitchAddon] = useState(10);

  // State to hold the uploaded image
  const [image, setImage] = useState(null);

  // State to track if audio (sound synthesis) is initialized
  const [isAudioInitialized, setIsAudioInitialized] = useState(false);

  // Reference for the audio synth object (Tone.js or similar)
  const synthRef = useRef(null);

  // Custom hook to run hand detection logic
  // Passes necessary refs and states to detect the hand and trigger sound/color interaction
  useHandDetection({
    setImage,
    webcamRef,
    canvasRef,
    image,
    isAudioInitialized,
    synthRef,
    pitchAdvisor,
    pitchAddon,
  });

  return (
    <ThemeProvider theme={theme}>
      {" "}
      {/* Applies the custom Material UI theme */}
      <CssBaseline /> {/* Resets default browser CSS for consistency */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
        }}
      >
        <Header />

        {/* make this area grow to push the footer down */}
        <Container
          component="main" // semantic tag
          maxWidth={false}
          disableGutters
          sx={{
            flexGrow: 1, // ← this is the key
            mt: 4,
            mb: 4,
            px: { xs: 2, sm: 4, md: 6 },
          }}
        >
          <Controls
            setImage={setImage}
            isAudioInitialized={isAudioInitialized}
            setIsAudioInitialized={setIsAudioInitialized}
            synthRef={synthRef}
          />

          {/* ────────────────────────────────────────────── */}
          {/* Main three-column layout: Left | Center | Right */}
          <Grid container spacing={2} alignItems="flex-start" sx={{ mt: 2 }}>
            {/* Left panel */}
            <Grid item xs={12} sm={4} md={3}>
              <Box
                sx={{
                  minHeight: 400, // start with at least 300px tall
                  maxHeight: "60vh", // cap at 60% of viewport height
                  overflowY: "auto", // scroll if content overflows
                  maxWidth: 400,
                  p: 2,
                  bgcolor: "background.paper",
                }}
              >
                <Typography variant="h6" color="error">
                  Welcome to the Herakoi Sonification App
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  A tool that
                  turns any image into sound.
                </Typography>

                <Typography
                  component="ol"
                  variant="body2"
                  sx={{ mt: 2, pl: 2 }}
                >
                  <li>Upload an image via the “Upload Background” button.</li>
                  <li>
                    Click “Initialize Audio” to activate the sound engine.
                  </li>
                  <li>
                    Hover your right‐hand index finger over the canvas—wherever
                    you point, the app reads that color and plays a tone.
                  </li>
                </Typography>

                <Typography variant="subtitle2" sx={{ mt: 2 }}>
                  Slider controls:
                </Typography>
                <Typography variant="body2" sx={{ pl: 2, mt: 1 }}>
                  • <strong>Pitch Advisor</strong> sets how “stretched” your
                  color range is mapped into musical notes (higher = bigger
                  jumps in pitch). • <strong>Pitch Addon</strong> shifts every
                  note up or down by a fixed amount, letting you brighten or
                  darken the whole soundscape.
                </Typography>

              </Box>
            </Grid>

            <Grid item xs={12} sm={8} md={6}>
              <Box
                sx={{
                  border: 2,
                  borderColor: "grey.300",
                  borderRadius: 1,
                  overflow: "hidden",
                }}
              >
                <CanvasDisplay webcamRef={webcamRef} canvasRef={canvasRef} />
              </Box>
            </Grid>

            <Grid item xs={12} sm={12} md={3}>
              <Box
                sx={{
                  p: 2,
                  border: 2,
                  borderColor: "info.main",
                  borderRadius: 1,
                  bgcolor: "background.paper",
                }}
              >
                <FormControl fullWidth>
                  <FormLabel>Pitch Advisor</FormLabel>
                  <Slider
                    value={pitchAdvisor}
                    onChange={(e, val) => setPitchAdvisor(val)}
                    step={1}
                    min={2}
                    max={5}
                    valueLabelDisplay="auto"
                  />
                </FormControl>

                <FormControl fullWidth sx={{ mt: 3 }}>
                  <FormLabel>Pitch Addon</FormLabel>
                  <Slider
                    value={pitchAddon}
                    onChange={(e, val) => setPitchAddon(val)}
                    step={1}
                    min={0}
                    max={50}
                    valueLabelDisplay="auto"
                  />
                </FormControl>
              </Box>
            </Grid>
          </Grid>
        </Container>
        <Footer />
      </Box>
    </ThemeProvider>
  );
}

export default App;
