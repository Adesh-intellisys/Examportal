
import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import "../../styles/UsersManagement.css";
import profilePic from "../../pages/Images/User/Profile-1.jpg";

/* =====================================================
   INITIAL USERS
===================================================== */

const initialUsers = [
  {
    id: 1,
    name: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    mobile: "+91 98765 43210",
    exam: "JEE",
    subscription: "Premium",
    status: "Active",
    lastActive: "2 mins ago",
    image: profilePic,
  },
  {
    id: 2,
    name: "Priya Patil",
    email: "priya.patil@example.com",
    mobile: "+91 97654 32109",
    exam: "NEET",
    subscription: "Free",
    status: "Active",
    lastActive: "15 mins ago",
    image: profilePic,
  },
  {
    id: 3,
    name: "Amit Kulkarni",
    email: "amit.kulkarni@example.com",
    mobile: "+91 96543 21098",
    exam: "JEE",
    subscription: "Expired",
    status: "Inactive",
    lastActive: "2 days ago",
    image: profilePic,
  },
  {
    id: 4,
    name: "Sneha Deshmukh",
    email: "sneha.d@example.com",
    mobile: "+91 95432 10987",
    exam: "NEET",
    subscription: "Premium",
    status: "Active",
    lastActive: "30 mins ago",
    image: profilePic,
  },
  {
    id: 5,
    name: "Rohan More",
    email: "rohan.more@example.com",
    mobile: "+91 94321 09876",
    exam: "CET",
    subscription: "Free",
    status: "Active",
    lastActive: "1 hour ago",
    image: profilePic,
  },
  {
    id: 6,
    name: "Anjali Jadhav",
    email: "anjali.j@example.com",
    mobile: "+91 93210 98765",
    exam: "JEE",
    subscription: "Premium",
    status: "Active",
    lastActive: "3 hours ago",
    image: profilePic,
  },
  {
    id: 7,
    name: "Omkar Pawar",
    email: "omkar.p@example.com",
    mobile: "+91 92109 87654",
    exam: "NEET",
    subscription: "Expired",
    status: "Inactive",
    lastActive: "5 days ago",
    image: profilePic,
  },
  {
    id: 8,
    name: "Pooja Shinde",
    email: "pooja.shinde@example.com",
    mobile: "+91 91098 76543",
    exam: "CET",
    subscription: "Premium",
    status: "Active",
    lastActive: "10 mins ago",
    image: profilePic,
  },
  {
    id: 9,
    name: "Snehal Patil",
    email: "snehal.patil@example.com",
    mobile: "+91 90987 65432",
    exam: "FMGE",
    subscription: "Premium",
    status: "Active",
    lastActive: "5 mins ago",
    image: profilePic,
  },
  {
    id: 10,
    name: "Akash Desai",
    email: "akash.desai@example.com",
    mobile: "+91 90876 54321",
    exam: "FMGE",
    subscription: "Free",
    status: "Active",
    lastActive: "20 mins ago",
    image: profilePic,
  },
];

/* =====================================================
   EMPTY FORM
===================================================== */

const emptyForm = {
  name: "",
  email: "",
  mobile: "",
  exam: "JEE",
  subscription: "Free",
  status: "Active",
  image: "",
};

/* =====================================================
   USERS MANAGEMENT COMPONENT
===================================================== */

const UsersManagement = () => {
  const [users, setUsers] = useState(initialUsers);

  const [search, setSearch] = useState("");
  const [exam, setExam] = useState("All Exams");
  const [subscription, setSubscription] = useState("All");
  const [status, setStatus] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);

  const [activeActionId, setActiveActionId] = useState(null);

  const [formData, setFormData] = useState({ ...emptyForm });

  /* =====================================================
     FILTER USERS
  ===================================================== */

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        user.name.toLowerCase().includes(searchValue) ||
        user.email.toLowerCase().includes(searchValue) ||
        user.mobile.toLowerCase().includes(searchValue);

      const matchesExam =
        exam === "All Exams" || user.exam === exam;

      const matchesSubscription =
        subscription === "All" ||
        user.subscription === subscription;

      const matchesStatus =
        status === "All" || user.status === status;

      return (
        matchesSearch &&
        matchesExam &&
        matchesSubscription &&
        matchesStatus
      );
    });
  }, [users, search, exam, subscription, status]);

  /* =====================================================
     PAGINATION
  ===================================================== */

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / pageSize)
  );

  const startIndex = (currentPage - 1) * pageSize;

  const currentUsers = filteredUsers.slice(
    startIndex,
    startIndex + pageSize
  );

  /* =====================================================
     CLOSE ADD / EDIT MODAL
  ===================================================== */

  const closeUserModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setFormData({ ...emptyForm });
  };

  /* =====================================================
     OPEN ADD USER MODAL
  ===================================================== */

  const handleAddUser = () => {
    setEditingUser(null);
    setFormData({ ...emptyForm });
    setShowModal(true);
  };

  /* =====================================================
     OPEN EDIT USER MODAL
  ===================================================== */

  const handleEditUser = (user) => {
    setEditingUser(user);

    setFormData({
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      exam: user.exam,
      subscription: user.subscription,
      status: user.status,
      image: user.image || "",
    });

    setShowModal(true);
    setActiveActionId(null);
  };

  /* =====================================================
     HANDLE PROFILE IMAGE UPLOAD
  ===================================================== */

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should be less than 5 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setFormData((prev) => ({
        ...prev,
        image: reader.result,
      }));
    };

    reader.onerror = () => {
      alert("Unable to read image. Please try again.");
    };

    reader.readAsDataURL(file);
  };

  /* =====================================================
     SAVE USER
  ===================================================== */

  const handleSaveUser = (e) => {
    e.preventDefault();

    if (editingUser) {
      // UPDATE EXISTING USER

      setUsers((prev) =>
        prev.map((user) =>
          user.id === editingUser.id
            ? {
                ...user,
                ...formData,
                image: formData.image || "",
              }
            : user
        )
      );

      // Update currently opened View Modal also
      if (viewUser?.id === editingUser.id) {
        setViewUser({
          ...editingUser,
          ...formData,
        });
      }
    } else {
      // ADD NEW USER

      const newUser = {
        id: Date.now(),
        ...formData,
        image: formData.image || "",
        lastActive: "Just now",
      };

      const updatedUsers = [...users, newUser];

      setUsers(updatedUsers);

      // Calculate filtered count
      const searchValue = search.toLowerCase().trim();

      const newFilteredCount = updatedUsers.filter((user) => {
        return (
          (user.name.toLowerCase().includes(searchValue) ||
            user.email.toLowerCase().includes(searchValue) ||
            user.mobile.toLowerCase().includes(searchValue)) &&
          (exam === "All Exams" || user.exam === exam) &&
          (subscription === "All" ||
            user.subscription === subscription) &&
          (status === "All" || user.status === status)
        );
      }).length;

      setCurrentPage(
        Math.max(1, Math.ceil(newFilteredCount / pageSize))
      );
    }

    closeUserModal();
  };

  /* =====================================================
     DELETE USER
  ===================================================== */

  const handleDeleteUser = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (confirmDelete) {
      const updatedUsers = users.filter(
        (user) => user.id !== id
      );

      setUsers(updatedUsers);
      setActiveActionId(null);

      if (viewUser?.id === id) {
        setViewUser(null);
      }

      const remainingCount = filteredUsers.length - 1;

      const pages = Math.max(
        1,
        Math.ceil(remainingCount / pageSize)
      );

      setCurrentPage((prev) => Math.min(prev, pages));
    }
  };

  /* =====================================================
     CHANGE USER STATUS
  ===================================================== */

  const handleToggleStatus = (user) => {
    setUsers((prev) =>
      prev.map((item) =>
        item.id === user.id
          ? {
              ...item,
              status:
                item.status === "Active"
                  ? "Inactive"
                  : "Active",
            }
          : item
      )
    );

    setActiveActionId(null);
  };

  /* =====================================================
     RESET FILTERS
  ===================================================== */

  const handleReset = () => {
    setSearch("");
    setExam("All Exams");
    setSubscription("All");
    setStatus("All");
    setCurrentPage(1);
  };

  /* =====================================================
     CHANGE PAGE
  ===================================================== */

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  /* =====================================================
     OPEN USER DETAILS
  ===================================================== */

  const handleViewUser = (user) => {
    setViewUser(user);
    setActiveActionId(null);
  };

  /* =====================================================
     PROFILE IMAGE FALLBACK
  ===================================================== */

  const handleProfileImageError = (e) => {
    e.currentTarget.style.display = "none";

    if (e.currentTarget.nextElementSibling) {
      e.currentTarget.nextElementSibling.style.display = "flex";
    }
  };

  /* =====================================================
     RETURN JSX
  ===================================================== */

  return (
    <div
      className="usersManagement"
      onClick={() => setActiveActionId(null)}
    >

      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <div className="usersHeader">
        <div>
          <h1>Users Management</h1>
          <p>
            Manage registered students and their subscriptions
          </p>
        </div>

        <button
          type="button"
          className="addUserBtn"
          onClick={handleAddUser}
        >
          <span className="plusIcon">+</span>
          Add User
        </button>
      </div>

      {/* =================================================
          FILTER SECTION
      ================================================= */}

      <div className="usersFilters">

        <div className="searchBox">
          <Search size={19} strokeWidth={2} className="searchIcon" />

          <input
            type="text"
            placeholder="Search by name, email or mobile"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="filterGroup">
          <label>Select Exam</label>

          <select
            value={exam}
            onChange={(e) => {
              setExam(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option>All Exams</option>
            <option>JEE</option>
            <option>NEET</option>
            <option>CET</option>
            <option>FMGE</option>
          </select>
        </div>

        <div className="filterGroup">
          <label>Subscription</label>

          <select
            value={subscription}
            onChange={(e) => {
              setSubscription(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option>All</option>
            <option>Premium</option>
            <option>Free</option>
            <option>Expired</option>
          </select>
        </div>

        <div className="filterGroup">
          <label>Account Status</label>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option>All</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>

        <button
          type="button"
          className="resetBtn"
          onClick={handleReset}
        >
          ↻ Reset
        </button>

      </div>

      {/* =================================================
          USERS TABLE
      ================================================= */}

      <div className="usersTableCard">

        <div className="tableScroll">
          <table className="usersTable">

            <thead>
              <tr>
                <th>User</th>
                <th>Mobile</th>
                <th>Exam</th>
                <th>Subscription</th>
                <th>Account Status</th>
                <th>Last Active</th>
                <th className="actionHeading">Action</th>
              </tr>
            </thead>

            <tbody>

              {currentUsers.length > 0 ? (
                currentUsers.map((user) => (

                  <tr key={user.id}>

                    {/* USER PROFILE */}

                    <td>
                      <div className="userInfo">

                        <div className="userAvatarWrapper">

                          {user.image ? (
                            <img
                              src={user.image}
                              alt={user.name}
                              className="userAvatar"
                              onError={handleProfileImageError}
                            />
                          ) : null}

                          <div
                            className="userAvatarFallback"
                            style={{
                              display: user.image ? "none" : "flex",
                            }}
                          >
                            {user.name.charAt(0).toUpperCase()}
                          </div>

                        </div>

                        <div className="userDetails">

                          <button
                            type="button"
                            className="userNameButton"
                            onClick={() => handleViewUser(user)}
                          >
                            {user.name}
                          </button>

                          <p>{user.email}</p>

                        </div>

                      </div>
                    </td>

                    {/* MOBILE */}

                    <td>
                      <span className="mobileNumber">
                        {user.mobile}
                      </span>
                    </td>

                    {/* EXAM */}

                    <td>
                      <span className={`examBadge ${user.exam.toLowerCase()}`}>
                        {user.exam}
                      </span>
                    </td>

                    {/* SUBSCRIPTION */}

                    <td>
                      <span
                        className={`subscriptionBadge ${user.subscription.toLowerCase()}`}
                      >
                        {user.subscription}
                      </span>
                    </td>

                    {/* ACCOUNT STATUS */}

                    <td>
                      <span
                        className={`statusBadge ${user.status.toLowerCase()}`}
                      >
                        <span className="statusDot"></span>
                        {user.status}
                      </span>
                    </td>

                    {/* LAST ACTIVE */}

                    <td>
                      <span className="lastActive">
                        {user.lastActive}
                      </span>
                    </td>

                    {/* THREE DOT ACTION */}

                    <td className="actionCell">

                      <div
                        className="actionWrapper"
                        onClick={(e) => e.stopPropagation()}
                      >

                        <button
                          type="button"
                          className="actionBtn"
                          onClick={() =>
                            setActiveActionId(
                              activeActionId === user.id
                                ? null
                                : user.id
                            )
                          }
                        >
                          ⋮
                        </button>

                        {activeActionId === user.id && (

                          <div className="actionDropdown">

                            {/* VIEW */}

                            <button
                              type="button"
                              onClick={() => handleViewUser(user)}
                            >
                              <span>👁</span> View
                            </button>

                            {/* EDIT */}

                            <button
                              type="button"
                              onClick={() => handleEditUser(user)}
                            >
                              <span>✎</span> Edit
                            </button>

                            {/* DELETE */}

                            <button
                              type="button"
                              className="deleteAction"
                              onClick={() => handleDeleteUser(user.id)}
                            >
                              <span>🗑</span> Delete
                            </button>

                          </div>
                        )}

                      </div>

                    </td>

                  </tr>

                ))
              ) : (

                <tr>
                  <td colSpan="7" className="noUsers">
                    No users found
                  </td>
                </tr>

              )}

            </tbody>

          </table>
        </div>

        {/* =================================================
            PAGINATION
        ================================================= */}

        <div className="tableFooter">

          <p>
            Showing{" "}
            <strong>
              {filteredUsers.length === 0 ? 0 : startIndex + 1}
            </strong>{" "}
            to{" "}
            <strong>
              {Math.min(
                startIndex + pageSize,
                filteredUsers.length
              )}
            </strong>{" "}
            of <strong>{filteredUsers.length}</strong> users
          </p>

          <div className="pagination">

            <button
              type="button"
              className="paginationArrow"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
            >
              ‹
            </button>

            {Array.from(
              { length: totalPages },
              (_, i) => i + 1
            ).map((page) => (

              <button
                type="button"
                key={page}
                className={`pageNumber ${
                  currentPage === page ? "activePage" : ""
                }`}
                onClick={() => handlePageChange(page)}
              >
                {page}
              </button>

            ))}

            <button
              type="button"
              className="paginationArrow"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              ›
            </button>

          </div>

        </div>

      </div>

      {/* =================================================
          ADD / EDIT USER MODAL
      ================================================= */}

      {showModal && (

        <div
          className="userModalOverlay"
          onClick={closeUserModal}
        >

          <div
            className="userModal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="userModalHeader">

              <div>
                <h2>
                  {editingUser ? "Edit User" : "Add New User"}
                </h2>

                <p>Enter student details below</p>
              </div>

              <button
                type="button"
                className="modalCloseBtn"
                onClick={closeUserModal}
              >
                ×
              </button>

            </div>

            {/* USER FORM */}

            <form onSubmit={handleSaveUser}>

              {/* PROFILE PICTURE UPLOAD */}

              <div className="profileUploadSection">

                <div className="profilePreview">

                  {formData.image ? (

                    <img
                      src={formData.image}
                      alt="Profile Preview"
                    />

                  ) : (

                    <span>
                      {formData.name?.charAt(0).toUpperCase() || "U"}
                    </span>

                  )}

                </div>

                <div className="profileUploadInfo">

                  <label>Profile Picture</label>

                  <p>
                    Upload or change student profile photo
                  </p>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />

                </div>

              </div>

              {/* FULL NAME */}

              <div className="formGroup">
                <label>Full Name</label>

                <input
                  type="text"
                  placeholder="Enter full name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </div>

              {/* EMAIL */}

              <div className="formGroup">
                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </div>

              {/* MOBILE */}

              <div className="formGroup">
                <label>Mobile Number</label>

                <input
                  type="tel"
                  placeholder="Enter mobile number"
                  value={formData.mobile}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      mobile: e.target.value,
                    })
                  }
                  required
                />
              </div>

              {/* EXAM AND SUBSCRIPTION */}

              <div className="formRow">

                <div className="formGroup">
                  <label>Select Exam</label>

                  <select
                    value={formData.exam}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        exam: e.target.value,
                      })
                    }
                  >
                    <option>JEE</option>
                    <option>NEET</option>
                    <option>CET</option>
                    <option>FMGE</option>
                  </select>
                </div>

                <div className="formGroup">
                  <label>Subscription</label>

                  <select
                    value={formData.subscription}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        subscription: e.target.value,
                      })
                    }
                  >
                    <option>Free</option>
                    <option>Premium</option>
                    <option>Expired</option>
                  </select>
                </div>

              </div>

              {/* ACCOUNT STATUS */}

              <div className="formGroup">
                <label>Account Status</label>

                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value,
                    })
                  }
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </div>

              {/* MODAL BUTTONS */}

              <div className="userModalActions">

                <button
                  type="button"
                  className="cancelModalBtn"
                  onClick={closeUserModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="saveUserBtn"
                >
                  {editingUser ? "Update User" : "Save User"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* =================================================
          VIEW USER DETAILS MODAL
      ================================================= */}

     
{/* VIEW USER MODAL */}
{viewUser && (
  <div
    className="userModalOverlay"
    onClick={() => setViewUser(null)}
  >
    <div
      className="userModal viewUserModal"
      onClick={(e) => e.stopPropagation()}
    >

      {/* HEADER */}
      <div className="userModalHeader">
        <div>
          <h2>User Details</h2>
          <p>Student account information</p>
        </div>

        <button
          type="button"
          className="modalCloseBtn"
          onClick={() => setViewUser(null)}
        >
          ×
        </button>
      </div>

      {/* PROFILE SECTION */}
      <div className="viewUserDetails">

        <div className="viewProfileSection">

          <div className="viewProfileImage">
            {viewUser.image ? (
              <img
                src={viewUser.image}
                alt={viewUser.name}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span>
                {viewUser.name?.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <h3>{viewUser.name}</h3>

          <p className="viewUserEmail">
            {viewUser.email}
          </p>

          <span
            className={`viewProfileStatus ${
              viewUser.status.toLowerCase()
            }`}
          >
            <span className="statusDot"></span>
            {viewUser.status}
          </span>

        </div>

        {/* USER INFORMATION */}
        <div className="viewInfoList">

          <div className="viewInfoRow">
            <span>Mobile Number</span>
            <strong>{viewUser.mobile}</strong>
          </div>

          <div className="viewInfoRow">
            <span>Selected Exam</span>
            <strong>{viewUser.exam}</strong>
          </div>

          <div className="viewInfoRow">
            <span>Subscription</span>
            <strong className="viewSubscription">
              {viewUser.subscription}
            </strong>
          </div>

          <div className="viewInfoRow">
            <span>Account Status</span>
            <strong
              className={
                viewUser.status === "Active"
                  ? "activeText"
                  : "inactiveText"
              }
            >
              {viewUser.status}
            </strong>
          </div>

          <div className="viewInfoRow">
            <span>Last Active</span>
            <strong>{viewUser.lastActive}</strong>
          </div>

        </div>

      </div>

    </div>
  </div>
)}

    </div>
  );
};

export default UsersManagement;
