import { useEffect, useRef, useCallback } from 'react';
import { Camera } from '@mediapipe/camera_utils'; // MediaPipe helper for webcam input
import { HAND_CONNECTIONS, Hands } from '@mediapipe/hands'; // MediaPipe Hands solution
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils'; // MediaPipe drawing utilities
import * as Tone from 'tone'; // Tone.js for audio generation

/**
 * useHandDetection Hook
 * 
 * Props:
 * - webcamRef: Reference to the webcam element.
 * - canvasRef: Reference to the canvas element where landmarks are drawn.
 * - image: Uploaded background image (base64).
 * - isAudioInitialized: Boolean indicating if audio context is ready.
 * - synthRef: Reference to the Tone.js Synth for sound output.
 * 
 * What it does:
 * - Initializes MediaPipe Hands for real-time hand detection.
 * - Draws the uploaded image and hand landmarks on the canvas.
 * - Detects fingertip (index finger) color and triggers corresponding audio notes.
 */
const useHandDetection = ({ webcamRef, canvasRef, image, isAudioInitialized, synthRef, pitchAdvisor, pitchAddon }) => {
  const handsRef = useRef(null); // Reference to the MediaPipe Hands instance
  const lastProcessedRef = useRef(Date.now()); // To throttle the processing rate (every 80ms)



  /**
   * Draws the uploaded background image onto the canvas, scaled to fit while maintaining aspect ratio.
   */
 const drawBackgroundImage = useCallback(() => {
  if (canvasRef.current && image) {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = image;

    console.log(image)

    img.onload = () => {
      const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
      const x = (canvas.width / 2) - (img.width / 2) * scale;
      const y = (canvas.height / 2) - (img.height / 2) * scale;

      ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear the previous image
      ctx.drawImage(img, x, y, img.width * scale, img.height * scale); // Draw the new image
    };
  }
}, [image, canvasRef]);



  /**
   * Converts RGB color values to HSV color space.
   * Useful to map hue/brightness to pitch and volume for sonification.
   */
  const rgbToHsv = (r, g, b) => {
    // Normalize RGB values to [0, 1]
    r = r / 255;
    g = g / 255;
    b = b / 255;
  
    // Find the maximum and minimum values of the normalized RGB components
    const cMax = Math.max(r, g, b);
    const cMin = Math.min(r, g, b);
    const delta = cMax - cMin;
  
    // Calculate Hue (H)
    let h = 0;
    if (delta !== 0) {
      if (cMax === r) {
        h = (60 * ((g - b) / delta) + 360) % 360;
      } else if (cMax === g) {
        h = (60 * ((b - r) / delta) + 120) % 360;
      } else if (cMax === b) {
        h = (60 * ((r - g) / delta) + 240) % 360;
      }
    }
  
    // Truncate the hue to 80% of the full range (0 to 288 degrees)
    h = h < 288 ? h : 0;
  
    // Calculate Saturation (S)
    const s = cMax === 0 ? 0 : delta / cMax;
  
    // Value is the maximum RGB component (brightness)
    const v = cMax;

    console.log(`Hue: ${h}, Saturation: ${s}, Brightness: ${v}`);
  
    return [ h, s * 100 , v ];
  };

  /**
   * Handles converting fingertip color data into a sound event.
   * Extracts pixel color where index finger tip is located and maps it to sound pitch and volume.
   */
  const handleSonification = useCallback((landmarks) => {
    const timer = setTimeout(() => {
      if (!isAudioInitialized) return;

      if (landmarks && landmarks.length > 0) {
        const fingertip = landmarks[8]; // Index fingertip landmark

        if (canvasRef.current && fingertip) {
          const ctx = canvasRef.current.getContext('2d');
          const pixelData = ctx.getImageData(
            fingertip.x * canvasRef.current.width,
            fingertip.y * canvasRef.current.height,
            1, 1
          ).data; // Get the color under fingertip

          const [r, g, b] = pixelData;

          // Ensure valid color data: check if the color is NaN or near black (0, 0, 0)
          if (isNaN(r) || isNaN(g) || isNaN(b) || (r === 0 && g === 0 && b === 0)) {
            console.log('Invalid color data detected, skipping sonification.');
            return; // Skip processing if the color data is invalid (black or NaN)
          }

          // Convert RGB to HSV
          const hsv = rgbToHsv(r, g, b);

          // Debugging logs to verify the extracted RGB values and calculated HSV values
          console.log(`Extracted RGB: ${r}, ${g}, ${b} -> HSV: ${hsv[0]}, ${hsv[1]}, ${hsv[2]}`);

          // const pitch_advisor = pitchAdvisor;
          // const pitch_addon = pitchAddon;
            console.log(pitchAddon);
  console.log(pitchAdvisor);

          // Map hue to pitch (musical note) and brightness to volume
          const pitch = Tone.Frequency(hsv[0] / pitchAdvisor + pitchAddon , 'midi').toNote(); // Map hue to musical note
          const volume = hsv[2]; // Map brightness to volume

          console.log(`Hue: ${hsv[0]}, Brightness: ${hsv[2]}, Pitch: ${pitch}, Volume: ${volume}`);

          if (synthRef.current) {
            synthRef.current.triggerAttackRelease(pitch, '8n', undefined, volume);
          }
        }
      }
    }, 30); // Delay for smoother processing

    return () => clearTimeout(timer);
  }, [isAudioInitialized, canvasRef, synthRef, pitchAddon,pitchAdvisor]);

  /**
   * Handles results from MediaPipe Hands.
   * Draws landmarks and triggers sonification if a right hand is detected.
   */
  const onResults = useCallback((results) => {
    const now = Date.now();

    if (now - lastProcessedRef.current > 20) { // Throttle frame processing
      lastProcessedRef.current = now;

      if (!canvasRef.current) return;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      if (image) drawBackgroundImage(); // Redraw background if needed

      if (
        results.multiHandLandmarks &&
        results.multiHandedness &&
        results.multiHandedness.length > 0
      ) {
        const handedness = results.multiHandedness[0].label;
        const correctedHandedness = handedness === 'Left' ? 'Right' : 'Left'; // Correct mirror view

        if (correctedHandedness === 'Right') {
          for (const landmarks of results.multiHandLandmarks) {
            drawConnectors(ctx, landmarks, HAND_CONNECTIONS, {
              color: '#00FF00',
              lineWidth: 0.5,
            }); // Draw finger connections
            drawLandmarks(ctx, landmarks, {
              color: '#FF0000',
              lineWidth: 0.2,
            }); // Draw landmarks

            handleSonification(landmarks); // Trigger sound based on fingertip
          }
        }
      }
    }
  }, [canvasRef, image, drawBackgroundImage, handleSonification]);

  /**
   * Initializes MediaPipe Hands and starts the webcam input.
   */
  useEffect(() => {
    const timer = setTimeout(() => {
      const hands = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      hands.onResults(onResults); // Attach the results callback
      handsRef.current = hands;

      let camera;
      if (webcamRef.current && webcamRef.current.video) {
        camera = new Camera(webcamRef.current.video, {
          onFrame: async () => {
            if (webcamRef.current && webcamRef.current.video) {
              await hands.send({ image: webcamRef.current.video });
            }
          },
          width: 640,
          height: 480,
        });
        camera.start(); // Start camera capture
      }

      // Clean up on component unmount
      return () => {
        if (camera) camera.stop();
        if (handsRef.current) {
          handsRef.current.close();
          handsRef.current = null;
        }
      };
    }, 0);

    return () => clearTimeout(timer);
  }, [onResults, webcamRef]);

  /**
   * Redraw background image when it changes.
   */
  useEffect(() => {
    if (image) drawBackgroundImage();
  }, [image, drawBackgroundImage]);
};

export default useHandDetection;
