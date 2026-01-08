Feature: User Authentication

  Scenario: User logs in with valid credentials
    Given user is on login page
    When user submits valid credentials
    Then user should see dashboard

  Scenario: User sees error with invalid credentials
    Given user is on login page
    When user submits invalid credentials
    Then user should see error message
