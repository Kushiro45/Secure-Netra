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
    <MDBox position="absolute" width="100%" bottom={0} py={4}>
      <Container>
        <MDBox
          width="100%"
          display="flex"
          flexDirection={{ xs: "column", lg: "row" }}
          justifyContent="center" // Changed to center the content
          alignItems="center"
          px={1.5}
        >
          <MDTypography variant="body2" color="text">
            &copy; {new Date().getFullYear()}, Secure NVR System. All Rights Reserved.
          </MDTypography>
          {/* The list of links has been removed. */}
        </MDBox>
      </Container>
    </MDBox>
  );
}

export default Footer;
