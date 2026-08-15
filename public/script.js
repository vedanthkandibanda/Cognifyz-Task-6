const registerForm =
    document.getElementById("registerForm")

const loginForm =
    document.getElementById("loginForm")

const registerMessage =
    document.getElementById("registerMessage")

const loginMessage =
    document.getElementById("loginMessage")

const profileSection =
    document.getElementById("profileSection")

const registerSection =
    document.getElementById("registerSection")

const loginSection =
    document.getElementById("loginSection")

const profileName =
    document.getElementById("profileName")

const profileEmail =
    document.getElementById("profileEmail")

const logoutButton =
    document.getElementById("logoutButton")

const profileMessage =
    document.getElementById("profileMessage")


// REGISTER

registerForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault()

        const name =
            document.getElementById("registerName").value.trim()

        const email =
            document.getElementById("registerEmail").value.trim()

        const password =
            document.getElementById("registerPassword").value


        const response = await fetch(
            "/api/register",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name: name,
                    email: email,
                    password: password
                })
            }
        )


        const data = await response.text()

        registerMessage.textContent = data


        if (response.ok) {
            registerForm.reset()
        }

    }
)


// LOGIN

loginForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault()

        const email =
            document.getElementById("loginEmail").value.trim()

        const password =
            document.getElementById("loginPassword").value


        const response = await fetch(
            "/api/login",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        )


        const data = await response.json()


        if (!response.ok) {

            loginMessage.textContent =
                data.message

            return
        }


        localStorage.setItem(
            "token",
            data.token
        )


        loginMessage.textContent =
            data.message


        loginForm.reset()

        showProfile()

    }
)


// PROFILE

async function showProfile() {

    const token =
        localStorage.getItem("token")


    if (!token) {
        return
    }


    const response = await fetch(
        "/api/profile",
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    )


    const data = await response.json()


    if (!response.ok) {

        localStorage.removeItem("token")

        profileMessage.textContent =
            data.message

        return
    }


    profileName.textContent =
        data.name

    profileEmail.textContent =
        data.email


    registerSection.style.display =
        "none"

    loginSection.style.display =
        "none"

    profileSection.style.display =
        "block"
}


// LOGOUT

logoutButton.addEventListener(
    "click",
    function () {

        localStorage.removeItem("token")

        profileSection.style.display =
            "none"

        registerSection.style.display =
            "block"

        loginSection.style.display =
            "block"

    }
)