import React from "react";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

import logo1 from "assets/images/logos/organizers/ncrb.png";
import logo2 from "assets/images/logos/organizers/bprd.png";
import logo3 from "assets/images/logos/organizers/cyberpeace.png";

function OrganizerLogos() {
  return (
    // This component is now only responsible for its own content.
    // All layout, backgrounds, and dividers are handled by the parent.
    <MDBox>
      <MDBox textAlign="center" pt={2} pb={1}>
        <MDTypography variant="caption" color="white" fontWeight="medium" sx={{ opacity: 0.7 }}>
          Organized By
        </MDTypography>
      </MDBox>
      <MDBox display="flex" justifyContent="space-around" alignItems="center" pb={2}>
        <MDBox
          component="img"
          src={logo1}
          alt="Organizer 1"
          sx={{ maxHeight: "80px", width: "auto" }}
        />
        <MDBox
          component="img"
          src={logo2}
          alt="Organizer 2"
          sx={{ maxHeight: "80px", width: "auto" }}
        />
        <MDBox
          component="img"
          src={logo3}
          alt="Organizer 3"
          sx={{ maxHeight: "80px", width: "auto" }}
        />
      </MDBox>
    </MDBox>
  );
}

export default OrganizerLogos;
