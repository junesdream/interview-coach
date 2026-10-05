import streamlit as st

# Side title
st.title("🎯 Interview Coach")

# Interview type
interview_type = st.selectbox("Interview type", ["Technical", "Behavioral"])

# Role input
role = st.text_input("Role", placeholder="e.g. Python Backend Developer")

# User input
user_input = st.text_area("Your question or topic")

# st.button returns True only on the rerun triggered by the click
if st.button("Send"):
    # Placeholder output – API call follows in step 4
    st.write(f"Type: {interview_type} | Role: {role}")
    st.write(f"Input: {user_input}")