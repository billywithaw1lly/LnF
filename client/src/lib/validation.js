/**
 * Validates SGSITS Enrollment Numbers
 * Format: 0801 (College Code) + DEPT + YEAR + ROLL
 * Example: 0101EE221001
 */
export const validateEnrollment = (enrollment) => {
  // Regex Breakdown:
  // ^0801        : Must start with SGSITS college code
  // [A-Z]{2}     : 2 uppercase letters for Dept (EE, CS, IT, ME, etc.)
  // \d{2}        : 2 digits for year (e.g., 22)
  // \d{4}        : 4 digits for the specific roll sequence
  // $            : End of string
  const sgsitsRegex = /^0801[A-Z]{2}\d{6}$/;

  if (!enrollment) {
    return { isValid: false, message: "Enrollment number is required." };
  }

  const upperEnrollment = enrollment.trim().toUpperCase();

  if (sgsitsRegex.test(upperEnrollment)) {
    return { isValid: true, message: "" };
  } else {
    return { 
      isValid: false, 
      message: "Invalid format. Please enter a correct enrollment number (e.g., 0801EE221001)." 
    };
  }
};