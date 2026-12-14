// src/components/MyFooter.js
import React from "react";
import { Box, Container, Link, Typography } from "@mui/material";
import GitHubIcon from "@mui/icons-material/GitHub";

// replace these with your real logo imports (or URLs)
import logoLeft from "../img/logo192.png";
import logoRight from "../img/infn.png";

const MyFooter = () => (
  <Box
    component="footer"
    sx={{
      boxShadow: "0px -4px 12px rgba(0, 0, 0, 0.12)",
      bgcolor: "primary.main",
      py: 3,
    }}
  >
    <Container maxWidth="lg" disableGutters>
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: { xs: 2, sm: 4, md: 6 } }}
      >
        {/* Left logo */}
        <Box
          component="img"
          src={logoLeft}
          alt="Left Logo"
          sx={{ height: 40, objectFit: "contain" }}
        />

        {/* Center content */}
        <Box textAlign="center">
          <Link
            href="https://github.com/muswarali/herakoi-web/wiki"
            target="_blank"
            rel="noopener"
            underline="none"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              color: "white",
            }}
          >
            <GitHubIcon sx={{ mr: 1 }} />
            View on GitHub
          </Link>
          <Typography variant="body2" color="white" sx={{ mt: 1 }}>
            © 2025 Muswar Ali
          </Typography>
        </Box>

        {/* Right logo */}
        <Box
          component="img"
          src={logoRight}
          alt="Right Logo"
          sx={{ height: 40, objectFit: "contain" }}
        />
      </Box>
    </Container>
  </Box>
);

export default MyFooter;
