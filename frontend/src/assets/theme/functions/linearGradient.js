/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
* This file has been updated to support multi-color gradients.
=========================================================
*/

/**
 * A helper function that creates a linear gradient CSS value.
 *
 * This function is now enhanced to accept any number of colors.
 * The last argument can optionally be an angle.
 *
 * @param {...string} colors - A list of colors for the gradient.
 * @param {number} [angle] - The angle of the gradient (optional).
 * @returns {string} The CSS linear-gradient string.
 */

function linearGradient(...args) {
  // Default angle if none is provided
  let angle = 195;
  const colors = [];

  // Check if the last argument is a number (the angle)
  if (typeof args[args.length - 1] === "number") {
    // If it is, pop it off the array and set it as the angle
    angle = args.pop();
  }

  // Whatever is left in the 'args' array are the colors
  args.forEach((arg) => colors.push(arg));

  // Join the colors with a comma to create a valid CSS gradient string
  return `linear-gradient(${angle}deg, ${colors.join(", ")})`;
}

export default linearGradient;
