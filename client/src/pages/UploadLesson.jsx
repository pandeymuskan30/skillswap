import { useEffect, useState } from "react";
import axios from "axios";
import "../styles/uploadwork.css";

const UploadWork = () => {

const [skills,setSkills] = useState([]);
const [skillId,setSkillId] = useState("");
const [title,setTitle] = useState("");
const [content,setContent] = useState("");

const user = JSON.parse(localStorage.getItem("user"));
const providerId = user?._id || user?.id;


/* =========================
FETCH PROVIDER SKILLS
========================= */

useEffect(()=>{

const fetchSkills = async()=>{

try{

const res = await axios.get(
`${process.env.REACT_APP_API_URL}/api/lesson/provider-skills/${providerId}`
);

setSkills(res.data);

}catch(err){

console.error(err);

}

};

fetchSkills();

},[providerId]);



/* =========================
UPLOAD LESSON
========================= */

const uploadLesson = async()=>{

if(!skillId || !title || !content){

alert("Please fill all fields");
return;

}

try{

await axios.post(
`${process.env.REACT_APP_API_URL}/api/lesson/upload`,
{
skillId,
providerId,
title,
content
}
);

alert("Lesson uploaded successfully");

setTitle("");
setContent("");
setSkillId("");

}catch(err){

console.error(err);

}

};



return(

<div className="upload-container">
<h2>Upload Lesson</h2>


{/* SELECT SKILL */}

<select
value={skillId}
onChange={(e)=>setSkillId(e.target.value)}
>

<option value="">Select Skill</option>

{skills.map(skill=>(
<option key={skill._id} value={skill._id}>
{skill.skillName}
</option>
))}

</select>

<br/><br/>


<input
type="text"
placeholder="Lesson Title"
value={title}
onChange={(e)=>setTitle(e.target.value)}
/>

<br/><br/>


<textarea
placeholder="Lesson Content"
value={content}
onChange={(e)=>setContent(e.target.value)}
style={{width:"300px",height:"120px"}}
/>

<br/><br/>


<button onClick={uploadLesson}>
Upload Lesson
</button>

</div>

);

};

export default UploadWork;