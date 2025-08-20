/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
*/

// @mui material components
import Container from "@mui/material/Container";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

function Footer() {
  return (
    <MDBox component="footer" py={3}>
      <Container>
        <MDBox
          display="flex"
          justifyContent="center" // Center the content
          alignItems="center"
          flexWrap="wrap"
          color="text"
          fontSize="sm"
          px={1.5}
        >
          <MDTypography variant="body2" color="textSecondary">
            &copy; {new Date().getFullYear()} Secure NVR System. All Rights Reserved.
          </MDTypography>
        </MDBox>
      </Container>
    </MDBox>
  );
}

export default Footer;
