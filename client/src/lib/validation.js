export const validateEnrollment = (enrollment) => {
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