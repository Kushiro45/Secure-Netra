import React from "react";
import PropTypes from "prop-types";
import Link from "@mui/material/Link";
import MDTypography from "components/MDTypography";
import MDBox from "components/MDBox";

// This is our custom parser component.
function DescriptionParser({ text }) {
  if (!text) {
    return null;
  }

  // Regular expression to find Markdown-style links like [text](url)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;

  // Regular expression to find citation tags like (Citation: name)
  const citationRegex = /\(Citation: ([^)]+)\)/g;

  // 1. Extract and remove all citations from the text first.
  const citations = [];
  let cleanText = text.replace(citationRegex, (match, citationName) => {
    citations.push(citationName.trim());
    return ""; // Remove the citation tag from the text
  });

  // 2. Process the text to split it into parts: plain text and links.
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = linkRegex.exec(cleanText)) !== null) {
    // Add the plain text before the link
    if (match.index > lastIndex) {
      parts.push(cleanText.substring(lastIndex, match.index));
    }
    // Add the link as a special object
    const [fullMatch, linkText, url] = match;
    parts.push({ type: "link", text: linkText, href: url });
    lastIndex = match.index + fullMatch.length;
  }

  // Add any remaining plain text after the last link
  if (lastIndex < cleanText.length) {
    parts.push(cleanText.substring(lastIndex));
  }

  return (
    <MDTypography variant="body2" sx={{ lineHeight: 1.8 }}>
      {/* 3. Render the parts */}
      {parts.map((part, index) => {
        if (typeof part === "string") {
          return <span key={index}>{part}</span>;
        }
        if (part.type === "link") {
          return (
            <Link href={part.href} target="_blank" rel="noopener noreferrer" key={index}>
              {part.text}
            </Link>
          );
        }
        return null;
      })}

      {/* 4. Render the collected citations at the bottom */}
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
    </MDTypography>
  );
}

DescriptionParser.propTypes = {
  text: PropTypes.string.isRequired,
};

export default DescriptionParser;
