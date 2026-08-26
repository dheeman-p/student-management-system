# Student Management System

The backend API for the student management system: it manages student records and user accounts.

## Language

**Student**:
A learner enrolled in the system, described by a name and a grade level. Distinct from a User account whose role is STUDENT; a Student is not currently linked to a User.
_Avoid_: user with role STUDENT

**Grade**:
The grade level or year a Student is in (e.g., "10"). Not a letter grade or an academic score.
_Avoid_: letter grade, score

**User**:
An account that can authenticate, carrying one of the roles ADMIN, TEACHER, or STUDENT.
_Avoid_: student, person
