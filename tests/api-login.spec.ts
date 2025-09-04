// Import Playwright test framework and assertion library
import { test, expect } from '@playwright/test';

// Base URL for JSONPlaceholder API - free fake REST API for testing and prototyping
const BASE_API_URL = 'https://jsonplaceholder.typicode.com';

// Test data payload for creating new user - using realistic Indian context
const createUserPayload = {
  name: 'Arjun Patel',                    // Full name following Indian naming convention
  username: 'arjun_qa_engineer',          // Professional username for QA context
  email: 'arjun.patel@testcorp.co.in',   // Corporate email with Indian domain
  phone: '+91-9876543210',               // Valid Indian mobile number format
  website: 'arjunpatel.dev',             // Professional website URL
  company: {
    name: 'TestCorp Solutions Pvt Ltd',   // Realistic Indian company name
    catchPhrase: 'Quality First, Always'  // QA-focused company motto
  }
};

// Test data for updating existing user information
const updateUserPayload = {
  name: 'Arjun Kumar Patel',             // Updated name with middle name
  username: 'arjun_senior_qa',           // Promoted username indicating seniority
  email: 'arjun.kumar@testcorp.co.in',  // Updated email reflecting name change
  phone: '+91-9876543211'                // New contact number
};

// Helper function to wait for element with retry mechanism - prevents flaky tests
async function waitForElementWithRetry(page: any, selector: string, maxRetries: number = 3, timeoutMs: number = 5000): Promise<any> {
  let element = null;
  
  // Retry loop to handle network delays and ensure test stability
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      element = page.locator(selector);
      await element.waitFor({ timeout: timeoutMs });
      break; // Exit loop on success
    } catch (error) {
      // Log retry attempt for debugging purposes
      console.log(`Retry attempt ${attempt + 1} for selector: ${selector}`);
      
      // Throw error only on final attempt to avoid infinite retries
      if (attempt === maxRetries - 1) throw error;
      
      // Wait before next retry to allow system to stabilize
      await page.waitForTimeout(1000);
    }
  }
  return element;
}

// Helper function for robust page state waiting - handles different loading scenarios
async function waitForPageState(page: any, state: string = 'domcontentloaded', timeoutMs: number = 15000): Promise<void> {
  try {
    // Wait for specific page load state with custom timeout
    await page.waitForLoadState(state, { timeout: timeoutMs });
  } catch (error) {
    // Fallback mechanism if specific state doesn't work
    console.log(`Page state '${state}' timeout, using fallback delay`);
    await page.waitForTimeout(2000);
  }
}

// Main test suite for User Management API functionality
test.describe('User Management API Test Suite', () => {

  // Test Case 1: Verify successful retrieval of single user details
  test('Should successfully fetch individual user information', async ({ request }) => {
    // Test data setup - using user ID 3 for consistent results
    const targetUserId = 3;
    
    // Execute GET request to fetch specific user
    const apiResponse = await request.get(`${BASE_API_URL}/users/${targetUserId}`);
    
    // Verify HTTP status code indicates success
    expect(apiResponse.status()).toBe(200);
    
    // Parse JSON response for detailed validation
    const userData = await apiResponse.json();
    
    // Validate user ID matches the requested ID
    expect(userData.id).toBe(targetUserId);
    
    // Ensure required fields are present and not empty
    expect(userData.name).toBeTruthy();
    expect(userData.email).toContain('@');          // Basic email format validation
    expect(userData.username).toBeTruthy();
    
    // Log test results for debugging and reporting
    console.log(`✓ User retrieved successfully: ${userData.name} (${userData.email})`);
  });

  // Test Case 2: Validate complete user list retrieval with data structure
  test('Should retrieve comprehensive user list with proper validation', async ({ request }) => {
    // Execute GET request to fetch all users
    const apiResponse = await request.get(`${BASE_API_URL}/users`);
    
    // Verify successful response
    expect(apiResponse.status()).toBe(200);
    
    // Parse response and validate data structure
    const userList = await apiResponse.json();
    expect(Array.isArray(userList)).toBe(true);
    expect(userList.length).toBeGreaterThan(5);     // Ensure minimum expected data
    
    // Validate each user object structure and data integrity
    userList.forEach((user: any) => {
      // Check for required properties
      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('name');
      expect(user).toHaveProperty('email');
      
      // Validate email format using regex pattern
      expect(user.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    });
    
    // Report test results
    console.log(`✓ Successfully retrieved ${userList.length} users from database`);
  });

  // Test Case 3: Create new user with comprehensive data validation
  test('Should create new user account with all required fields', async ({ request }) => {
    // Execute POST request to create new user
    const apiResponse = await request.post(`${BASE_API_URL}/users`, {
      data: createUserPayload
    });
    
    // Verify creation success with 201 status code
    expect(apiResponse.status()).toBe(201);
    
    // Parse response and validate created user data
    const createdUser = await apiResponse.json();
    
    // Validate auto-generated ID is present
    expect(createdUser.id).toBeTruthy();
    
    // Verify all submitted data is correctly stored
    expect(createdUser.name).toBe(createUserPayload.name);
    expect(createdUser.email).toBe(createUserPayload.email);
    expect(createdUser.username).toBe(createUserPayload.username);
    
    // Log creation success with key details
    console.log(`✓ New user created successfully with ID: ${createdUser.id}`);
  });

  // Test Case 4: Update existing user information with validation
  test('Should update existing user data correctly', async ({ request }) => {
    // Define target user for update operation
    const targetUserId = 5;
    
    // Execute PUT request to update user information
    const apiResponse = await request.put(`${BASE_API_URL}/users/${targetUserId}`, {
      data: updateUserPayload
    });
    
    // Verify successful update
    expect(apiResponse.status()).toBe(200);
    
    // Parse response and validate updated data
    const updatedUser = await apiResponse.json();
    expect(updatedUser.name).toBe(updateUserPayload.name);
    expect(updatedUser.email).toBe(updateUserPayload.email);
    expect(updatedUser.username).toBe(updateUserPayload.username);
    
    // Log update confirmation
    console.log(`✓ User ${targetUserId} updated successfully`);
  });

  // Test Case 5: Delete user with proper cleanup verification
  test('Should remove user from system successfully', async ({ request }) => {
    // Select user for deletion
    const userToDelete = 8;
    
    // Execute DELETE request
    const apiResponse = await request.delete(`${BASE_API_URL}/users/${userToDelete}`);
    
    // Verify successful deletion
    expect(apiResponse.status()).toBe(200);
    
    // Log deletion confirmation
    console.log(`✓ User ${userToDelete} removed from system successfully`);
  });

  // Test Case 6: Error handling for invalid user ID requests
  test('Should handle invalid user ID requests gracefully', async ({ request }) => {
    // Use clearly invalid user ID for testing
    const invalidUserId = 99999;
    
    // Execute request with invalid ID
    const apiResponse = await request.get(`${BASE_API_URL}/users/${invalidUserId}`);
    
    // Verify proper error response
    expect(apiResponse.status()).toBe(404);
    
    // Log error handling confirmation
    console.log(`✓ Invalid user ID ${invalidUserId} handled correctly with 404`);
  });

});

// Test suite for Blog Post Management API functionality
test.describe('Blog Post Management API Test Suite', () => {

  // Test data for blog post creation
  const blogPostData = {
    title: 'Advanced API Testing Strategies for Modern Applications',
    body: 'In today\'s rapidly evolving software landscape, API testing has become crucial for ensuring system reliability. This comprehensive guide explores advanced techniques for effective API validation, including authentication patterns, error handling, and performance optimization strategies.',
    userId: 7
  };

  // Test data for blog post updates
  const updatedPostData = {
    title: 'Comprehensive Guide to API Test Automation',
    body: 'API test automation requires careful consideration of various factors including data management, environment configuration, and continuous integration practices. This article provides practical insights for implementing robust API testing frameworks.',
    userId: 7
  };

  // Test Case 7: Retrieve individual blog post with content validation
  test('Should fetch specific blog post with complete data', async ({ request }) => {
    // Target specific post for testing
    const targetPostId = 15;
    
    // Execute GET request for specific post
    const apiResponse = await request.get(`${BASE_API_URL}/posts/${targetPostId}`);
    
    // Verify successful retrieval
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate post data
    const postData = await apiResponse.json();
    expect(postData.id).toBe(targetPostId);
    expect(postData.title).toBeTruthy();
    expect(postData.body).toBeTruthy();
    expect(postData.userId).toBeTruthy();
    
    // Log retrieval success
    console.log(`✓ Retrieved post: "${postData.title}"`);
  });

  // Test Case 8: Retrieve all posts with pagination and structure validation
  test('Should fetch complete posts collection with proper structure', async ({ request }) => {
    // Execute GET request for all posts
    const apiResponse = await request.get(`${BASE_API_URL}/posts`);
    
    // Verify successful response
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate posts collection
    const postsCollection = await apiResponse.json();
    expect(Array.isArray(postsCollection)).toBe(true);
    expect(postsCollection.length).toBeGreaterThan(50);  // Ensure sufficient test data
    
    // Validate post structure consistency
    const samplePost = postsCollection[0];
    expect(samplePost).toHaveProperty('id');
    expect(samplePost).toHaveProperty('title');
    expect(samplePost).toHaveProperty('body');
    expect(samplePost).toHaveProperty('userId');
    
    // Log collection retrieval success
    console.log(`✓ Found ${postsCollection.length} posts in the system`);
  });

  // Test Case 9: Create new blog post with content validation
  test('Should publish new blog post successfully', async ({ request }) => {
    // Execute POST request to create new post
    const apiResponse = await request.post(`${BASE_API_URL}/posts`, {
      data: blogPostData
    });
    
    // Verify successful creation
    expect(apiResponse.status()).toBe(201);
    
    // Parse and validate created post
    const publishedPost = await apiResponse.json();
    expect(publishedPost.id).toBeTruthy();
    expect(publishedPost.title).toBe(blogPostData.title);
    expect(publishedPost.body).toBe(blogPostData.body);
    expect(publishedPost.userId).toBe(blogPostData.userId);
    
    // Log publication success
    console.log(`✓ Blog post published successfully with ID: ${publishedPost.id}`);
  });

  // Test Case 10: Update existing blog post content
  test('Should modify existing blog post content correctly', async ({ request }) => {
    // Target post for modification
    const targetPostId = 12;
    
    // Execute PUT request to update post
    const apiResponse = await request.put(`${BASE_API_URL}/posts/${targetPostId}`, {
      data: updatedPostData
    });
    
    // Verify successful update
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate updated content
    const modifiedPost = await apiResponse.json();
    expect(modifiedPost.title).toBe(updatedPostData.title);
    expect(modifiedPost.body).toBe(updatedPostData.body);
    
    // Log modification success
    console.log(`✓ Post ${targetPostId} updated with new content successfully`);
  });

  // Test Case 11: Delete blog post with cleanup verification
  test('Should remove blog post from platform successfully', async ({ request }) => {
    // Select post for deletion
    const postToDelete = 25;
    
    // Execute DELETE request
    const apiResponse = await request.delete(`${BASE_API_URL}/posts/${postToDelete}`);
    
    // Verify successful deletion
    expect(apiResponse.status()).toBe(200);
    
    // Log deletion confirmation
    console.log(`✓ Blog post ${postToDelete} removed successfully`);
  });

  // Test Case 12: Filter posts by author with data integrity validation
  test('Should filter posts by specific author correctly', async ({ request }) => {
    // Define target author for filtering
    const targetAuthorId = 4;
    
    // Execute filtered GET request
    const apiResponse = await request.get(`${BASE_API_URL}/posts?userId=${targetAuthorId}`);
    
    // Verify successful filtering
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate filtered results
    const authorPosts = await apiResponse.json();
    expect(Array.isArray(authorPosts)).toBe(true);
    
    // Verify all posts belong to specified author
    authorPosts.forEach((post: any) => {
      expect(post.userId).toBe(targetAuthorId);
    });
    
    // Log filtering results
    console.log(`✓ Author ${targetAuthorId} has ${authorPosts.length} published posts`);
  });

});

// Test suite for Comment System API functionality
test.describe('Comment System API Test Suite', () => {

  // Test data for comment creation
  const commentData = {
    postId: 18,
    name: 'Priya Sharma',
    email: 'priya.sharma@testcorp.co.in',
    body: 'Excellent article on API testing methodologies! The detailed explanation of authentication patterns was particularly insightful. Looking forward to implementing these strategies in our current project. Thank you for sharing such valuable content.'
  };

  // Test Case 13: Retrieve comments for specific post
  test('Should fetch comments for specific post with validation', async ({ request }) => {
    // Target post for comment retrieval
    const targetPostId = 10;
    
    // Execute GET request for post comments
    const apiResponse = await request.get(`${BASE_API_URL}/posts/${targetPostId}/comments`);
    
    // Verify successful retrieval
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate comments data
    const commentsData = await apiResponse.json();
    expect(Array.isArray(commentsData)).toBe(true);
    
    // Validate comment structure if comments exist
    if (commentsData.length > 0) {
      const sampleComment = commentsData[0];
      expect(sampleComment).toHaveProperty('postId', targetPostId);
      expect(sampleComment).toHaveProperty('name');
      expect(sampleComment).toHaveProperty('email');
      expect(sampleComment).toHaveProperty('body');
    }
    
    // Log retrieval results
    console.log(`✓ Post ${targetPostId} has ${commentsData.length} comments`);
  });

  // Test Case 14: Retrieve all system comments with structure validation
  test('Should retrieve all comments from system with proper validation', async ({ request }) => {
    // Execute GET request for all comments
    const apiResponse = await request.get(`${BASE_API_URL}/comments`);
    
    // Verify successful response
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate comments collection
    const allComments = await apiResponse.json();
    expect(Array.isArray(allComments)).toBe(true);
    expect(allComments.length).toBeGreaterThan(100);    // Ensure sufficient test data
    
    // Log collection size
    console.log(`✓ Total comments in system: ${allComments.length}`);
  });

  // Test Case 15: Add new comment with content validation
  test('Should add new comment to blog post successfully', async ({ request }) => {
    // Execute POST request to create comment
    const apiResponse = await request.post(`${BASE_API_URL}/comments`, {
      data: commentData
    });
    
    // Verify successful creation
    expect(apiResponse.status()).toBe(201);
    
    // Parse and validate created comment
    const addedComment = await apiResponse.json();
    expect(addedComment.id).toBeTruthy();
    expect(addedComment.name).toBe(commentData.name);
    expect(addedComment.email).toBe(commentData.email);
    expect(addedComment.body).toBe(commentData.body);
    
    // Log creation success
    console.log(`✓ Comment added successfully by ${addedComment.name}`);
  });

  // Test Case 16: Validate comment email format compliance
  test('Should validate comment email format correctly', async ({ request }) => {
    // Retrieve specific comment for email validation
    const apiResponse = await request.get(`${BASE_API_URL}/comments/50`);
    
    // Verify successful retrieval
    expect(apiResponse.status()).toBe(200);
    
    // Parse comment and validate email format
    const commentData = await apiResponse.json();
    expect(commentData.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    
    // Log validation success
    console.log(`✓ Comment email validation passed: ${commentData.email}`);
  });

});

// Test suite for Photo Gallery API functionality
test.describe('Photo Gallery API Test Suite', () => {

  // Test Case 17: Retrieve photo album contents with metadata validation
  test('Should fetch photo album contents with complete metadata', async ({ request }) => {
    // Target specific album for testing
    const targetAlbumId = 3;
    
    // Execute GET request for album photos
    const apiResponse = await request.get(`${BASE_API_URL}/albums/${targetAlbumId}/photos`);
    
    // Verify successful retrieval
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate photos data
    const photosData = await apiResponse.json();
    expect(Array.isArray(photosData)).toBe(true);
    
    // Validate photo structure if photos exist
    if (photosData.length > 0) {
      const samplePhoto = photosData[0];
      expect(samplePhoto).toHaveProperty('albumId', targetAlbumId);
      expect(samplePhoto).toHaveProperty('title');
      expect(samplePhoto).toHaveProperty('url');
      expect(samplePhoto).toHaveProperty('thumbnailUrl');
      expect(samplePhoto.url).toMatch(/^https?:\/\/.+/);    // Validate URL format
    }
    
    // Log album contents
    console.log(`✓ Album ${targetAlbumId} contains ${photosData.length} photos`);
  });

  // Test Case 18: Retrieve specific photo details with URL validation
  test('Should fetch specific photo details with URL validation', async ({ request }) => {
    // Target specific photo for testing
    const targetPhotoId = 150;
    
    // Execute GET request for photo details
    const apiResponse = await request.get(`${BASE_API_URL}/photos/${targetPhotoId}`);
    
    // Verify successful retrieval
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate photo details
    const photoDetails = await apiResponse.json();
    expect(photoDetails.id).toBe(targetPhotoId);
    expect(photoDetails.title).toBeTruthy();
    expect(photoDetails.url).toMatch(/^https?:\/\/.+/);
    expect(photoDetails.thumbnailUrl).toMatch(/^https?:\/\/.+/);
    
    // Log photo details
    console.log(`✓ Photo details retrieved: "${photoDetails.title}"`);
  });

  // Test Case 19: List all available albums with structure validation
  test('Should list all available albums with proper structure', async ({ request }) => {
    // Execute GET request for all albums
    const apiResponse = await request.get(`${BASE_API_URL}/albums`);
    
    // Verify successful response
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate albums collection
    const albumsCollection = await apiResponse.json();
    expect(Array.isArray(albumsCollection)).toBe(true);
    expect(albumsCollection.length).toBeGreaterThan(20);   // Ensure sufficient test data
    
    // Validate album structure
    const sampleAlbum = albumsCollection[0];
    expect(sampleAlbum).toHaveProperty('id');
    expect(sampleAlbum).toHaveProperty('title');
    expect(sampleAlbum).toHaveProperty('userId');
    
    // Log collection size
    console.log(`✓ System has ${albumsCollection.length} photo albums`);
  });

});

// Test suite for Task Management API functionality
test.describe('Task Management API Test Suite', () => {

  // Test data for task creation
  const taskCreationData = {
    userId: 6,
    title: 'Implement comprehensive API test automation framework',
    completed: false
  };

  // Test Case 20: Retrieve user task list with completion status
  test('Should fetch user task list with completion tracking', async ({ request }) => {
    // Target specific user for task retrieval
    const targetUserId = 2;
    
    // Execute GET request for user tasks
    const apiResponse = await request.get(`${BASE_API_URL}/users/${targetUserId}/todos`);
    
    // Verify successful retrieval
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate tasks data
    const tasksData = await apiResponse.json();
    expect(Array.isArray(tasksData)).toBe(true);
    
    // Validate task structure and data integrity
    tasksData.forEach((task: any) => {
      expect(task).toHaveProperty('userId', targetUserId);
      expect(task).toHaveProperty('title');
      expect(task).toHaveProperty('completed');
      expect(typeof task.completed).toBe('boolean');
    });
    
    // Calculate completion statistics
    const completedTasks = tasksData.filter((task: any) => task.completed).length;
    console.log(`✓ User ${targetUserId} has ${completedTasks} completed out of ${tasksData.length} tasks`);
  });

  // Test Case 21: Create new task item with validation
  test('Should create new task item successfully', async ({ request }) => {
    // Execute POST request to create new task
    const apiResponse = await request.post(`${BASE_API_URL}/todos`, {
      data: taskCreationData
    });
    
    // Verify successful creation
    expect(apiResponse.status()).toBe(201);
    
    // Parse and validate created task
    const createdTask = await apiResponse.json();
    expect(createdTask.id).toBeTruthy();
    expect(createdTask.title).toBe(taskCreationData.title);
    expect(createdTask.completed).toBe(taskCreationData.completed);
    expect(createdTask.userId).toBe(taskCreationData.userId);
    
    // Log creation success
    console.log(`✓ New task created successfully: "${createdTask.title}"`);
  });

  // Test Case 22: Mark task as completed with status validation
  test('Should mark task as completed correctly', async ({ request }) => {
    // Target task for completion
    const targetTaskId = 15;
    const completedTaskData = {
      ...taskCreationData,
      completed: true
    };
    
    // Execute PUT request to update task status
    const apiResponse = await request.put(`${BASE_API_URL}/todos/${targetTaskId}`, {
      data: completedTaskData
    });
    
    // Verify successful update
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate updated task
    const updatedTask = await apiResponse.json();
    expect(updatedTask.completed).toBe(true);
    
    // Log completion success
    console.log(`✓ Task ${targetTaskId} marked as completed successfully`);
  });

  // Test Case 23: Retrieve all system tasks with statistics
  test('Should retrieve all system tasks with completion statistics', async ({ request }) => {
    // Execute GET request for all tasks
    const apiResponse = await request.get(`${BASE_API_URL}/todos`);
    
    // Verify successful response
    expect(apiResponse.status()).toBe(200);
    
    // Parse and validate tasks collection
    const allTasks = await apiResponse.json();
    expect(Array.isArray(allTasks)).toBe(true);
    expect(allTasks.length).toBeGreaterThan(50);       // Ensure sufficient test data
    
    // Calculate system-wide statistics
    const completedCount = allTasks.filter((task: any) => task.completed).length;
    const pendingCount = allTasks.length - completedCount;
    
    // Log system statistics
    console.log(`✓ System stats: ${completedCount} completed, ${pendingCount} pending tasks`);
  });

});

// Test suite for API Performance and Reliability validation
test.describe('API Performance and Reliability Test Suite', () => {

  // Test Case 24: Response time performance validation
  test('Should respond within acceptable time limits', async ({ request }) => {
    // Record start time for performance measurement
    const startTime = Date.now();
    
    // Execute GET request for performance testing
    const apiResponse = await request.get(`${BASE_API_URL}/posts`);
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    // Verify successful response
    expect(apiResponse.status()).toBe(200);
    
    // Validate response time meets performance requirements
    expect(responseTime).toBeLessThan(2000);           // Maximum 2 seconds response time
    
    // Log performance metrics
    console.log(`✓ API response time: ${responseTime}ms (within acceptable limits)`);
  });

  // Test Case 25: Concurrent request handling validation
  test('Should handle concurrent requests properly', async ({ request }) => {
    // Create multiple concurrent requests for load testing
    const concurrentRequests = [
      request.get(`${BASE_API_URL}/users/1`),
      request.get(`${BASE_API_URL}/posts/1`),
      request.get(`${BASE_API_URL}/comments/1`),
      request.get(`${BASE_API_URL}/albums/1`),
      request.get(`${BASE_API_URL}/todos/1`)
    ];
    
    // Execute all requests concurrently
    const responses = await Promise.all(concurrentRequests);
    
    // Validate all requests completed successfully
    responses.forEach((response: any) => {
      expect(response.status()).toBe(200);
    });
    
    // Log concurrent handling success
    console.log(`✓ Successfully handled ${concurrentRequests.length} concurrent requests`);
  });

  // Test Case 26: Content type header validation
  test('Should return proper content type headers', async ({ request }) => {
    // Execute GET request for header validation
    const apiResponse = await request.get(`${BASE_API_URL}/users/1`);
    
    // Verify successful response
    expect(apiResponse.status()).toBe(200);
    
    // Validate response headers
    const responseHeaders = apiResponse.headers();
    expect(responseHeaders['content-type']).toContain('application/json');
    
    // Validate response data structure
    const responseData = await apiResponse.json();
    expect(typeof responseData).toBe('object');
    
    // Log header validation success
    console.log(`✓ Content-Type header verified: ${responseHeaders['content-type']}`);
  });

  // Test Case 27: Malformed request handling validation
  test('Should handle malformed requests appropriately', async ({ request }) => {
    // Execute request to non-existent endpoint
    const apiResponse = await request.get(`${BASE_API_URL}/invalid-endpoint-xyz`);
    
    // Verify proper error response
    expect(apiResponse.status()).toBe(404);
    
    // Log error handling confirmation
    console.log(`✓ Malformed request handled correctly with status: ${apiResponse.status()}`);
  });

  // Test Case 28: Data consistency validation across endpoints
  test('Should validate response data consistency across related endpoints', async ({ request }) => {
    // Execute related requests for consistency validation
    const userResponse = await request.get(`${BASE_API_URL}/users/1`);
    const userPostsResponse = await request.get(`${BASE_API_URL}/users/1/posts`);
    
    // Verify both requests successful
    expect(userResponse.status()).toBe(200);
    expect(userPostsResponse.status()).toBe(200);
    
    // Parse response data
    const userData = await userResponse.json();
    const userPosts = await userPostsResponse.json();
    
    // Validate data consistency between endpoints
    userPosts.forEach((post: any) => {
      expect(post.userId).toBe(userData.id);
    });
    
    // Log consistency validation success
    console.log(`✓ Data consistency verified for user ${userData.name} with ${userPosts.length} posts`);
  });

});