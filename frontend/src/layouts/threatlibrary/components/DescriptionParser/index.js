// frontend/src/layouts/threatlibrary/components/DescriptionParser/index.js

import React from "react";
import PropTypes from "prop-types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "@mui/material/Link";
import MDTypography from "components/MDTypography";
import MDBox from "components/MDBox";

// This is the new, robust parser using a dedicated library.
function DescriptionParser({ text }) {
  if (!text) {
    return null;
  }

  // --- Citation Handling ---
  // We still handle citations manually first, as they are a custom format.
  const citationRegex = /\(Citation: ([^)]+)\)/g;
  const citations = [];
  const markdownText = text.replace(citationRegex, (match, citationName) => {
    citations.push(citationName.trim());
    return ""; // Remove the citation tag from the text
  });

  return (
    <>
      <ReactMarkdown
        // Use the remark-gfm plugin for extended features
        remarkPlugins={[remarkGfm]}
        // This is the key: we tell the library how to render HTML elements
        // using our Material Dashboard components for consistent styling.
        components={{
          // Render paragraphs with correct styling and spacing
          p: ({ node, ...props }) => (
            <MDTypography variant="body2" sx={{ marginBottom: 1.5, lineHeight: 1.8 }} {...props} />
          ),
          // Render links using the MUI Link component
          a: ({ node, ...props }) => <Link target="_blank" rel="noopener noreferrer" {...props} />,
          // Render bulleted lists correctly
          ul: ({ node, ...props }) => <MDBox component="ul" sx={{ pl: 4, mb: 1.5 }} {...props} />,
          li: ({ node, ...props }) => (
            <MDTypography variant="body2" component="li" sx={{ pb: 0.5 }} {...props} />
          ),
        }}
      >
        {markdownText}
      </ReactMarkdown>

      {/* Render the collected citations at the bottom */}
      {citations.length > 0 && (
        <MDBox mt={2}>
          <MDTypography variant="caption" fontWeight="bold">
            Sources:{" "}
          </MDTypography>
          {citations.map((cite, index) => (
            <MDTypography
              key={index}
              variant="caption"
              sx={{ fontStyle: "italic", "&:not(:last-child)::after": { content: '", "' } }}
            >
              {cite}
            </MDTypography>
          ))}
        </MDBox>
      )}
    </>
  );
}

DescriptionParser.propTypes = {
  text: PropTypes.string.isRequired,
};

export default DescriptionParser;
