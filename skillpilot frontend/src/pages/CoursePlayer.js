import React from "react";
import { useParams } from "react-router-dom";

const CoursePlayer = () => {
  const { id } = useParams();

  return (
    <div style={{ padding: "20px" }}>
      <h2>Course Learning Page</h2>
      <p>Course ID: {id}</p>
      <p>Videos and materials will appear here.</p>
    </div>
  );
};

export default CoursePlayer;