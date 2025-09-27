// frontend/src/layouts/cameradetail/components/CameraPlayer.js

import React from "react";
import PropTypes from "prop-types";
import Hls from "hls.js";

// @mui material components
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import Icon from "@mui/material/Icon";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// HLS Player Component
const HlsPlayer = ({ cameraName }) => {
  const videoRef = React.useRef(null);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    if (!cameraName || !videoRef.current) return undefined;

    const hlsUrl = `${process.env.REACT_APP_MTX_HLS_URL}/${cameraName}/index.m3u8`;
    const videoElement = videoRef.current;
    let hlsPlayer;

    const onManifestParsed = () => {
      videoElement.play().catch(() => console.error("Autoplay was prevented by the browser."));
      setError(null);
    };

    const onHlsError = (event, data) => {
      if (data.fatal) {
        setError(`Stream error: ${data.details}`);
      }
    };

    if (Hls.isSupported()) {
      hlsPlayer = new Hls();
      hlsPlayer.loadSource(hlsUrl);
      hlsPlayer.attachMedia(videoElement);
      hlsPlayer.on(Hls.Events.MANIFEST_PARSED, onManifestParsed);
      hlsPlayer.on(Hls.Events.ERROR, onHlsError);
    } else if (videoElement.canPlayType("application/vnd.apple.mpegurl")) {
      videoElement.src = hlsUrl;
      videoElement.addEventListener("loadedmetadata", onManifestParsed);
    }

    return () => {
      if (hlsPlayer) {
        hlsPlayer.destroy();
      }
      videoElement.removeEventListener("loadedmetadata", onManifestParsed);
    };
  }, [cameraName]);

  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        controls={false}
        style={{ width: "100%", height: "100%" }}
      />
      {error && (
        <MDBox
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.7)",
          }}
        >
          <Icon color="error" fontSize="large">
            error_outline
          </Icon>
          <MDTypography sx={{ mt: 1, color: "white", p: 2, textAlign: "center" }}>
            {error}
          </MDTypography>
        </MDBox>
      )}
    </>
  );
};

HlsPlayer.propTypes = {
  cameraName: PropTypes.string,
};

HlsPlayer.defaultProps = {
  cameraName: null,
};

// Main CameraPlayer Component
function CameraPlayer({ camera, isLive, selectedVideoUrl, isPlaybackLoading }) {
  return (
    <Card>
      <MDBox p={2}>
        <MDTypography variant="h5" sx={{ display: "flex", alignItems: "center" }}>
          <MDBox
            component="span"
            sx={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              backgroundColor: "success.main",
              marginRight: "8px",
              boxShadow: (theme) => `0 0 5px ${theme.palette.success.main}`,
            }}
          />
          {camera ? `${camera.name} - Main Feed` : "Loading..."}
        </MDTypography>
      </MDBox>
      <MDBox
        sx={{
          position: "relative",
          width: "100%",
          paddingTop: "56.25%", // 16:9 Aspect Ratio
          backgroundColor: "black",
        }}
      >
        <MDBox
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {isPlaybackLoading ? (
            <CircularProgress color="info" />
          ) : (
            <>
              {isLive ? (
                // Use the new HlsPlayer for live feeds
                <HlsPlayer cameraName={camera?.name} />
              ) : (
                // Playback for recordings remains the same
                selectedVideoUrl && (
                  <video
                    key={selectedVideoUrl}
                    src={selectedVideoUrl}
                    controls
                    autoPlay
                    style={{ width: "100%", height: "100%" }}
                  >
                    Your browser does not support the video tag.
                  </video>
                )
              )}
            </>
          )}
        </MDBox>
      </MDBox>
    </Card>
  );
}

CameraPlayer.propTypes = {
  camera: PropTypes.shape({
    name: PropTypes.string,
  }),
  isLive: PropTypes.bool.isRequired,
  selectedVideoUrl: PropTypes.string,
  isPlaybackLoading: PropTypes.bool.isRequired,
};

CameraPlayer.defaultProps = {
  camera: null,
  selectedVideoUrl: null,
};

export default CameraPlayer;
