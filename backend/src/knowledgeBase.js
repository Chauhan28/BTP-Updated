'use strict';

const knowledgeBases = {
  1: {
    title: "Two Sum",
    keyIdea: "Instead of checking every pair, store each visited number's index so you can check whether its complement (target minus current value) has already appeared in constant time.",
    approaches: [
      { name: "Brute Force Pair Check", timeComplexity: "O(n^2)", spaceComplexity: "O(1)", summary: "Check every pair (i, j) with i < j to test whether nums[i] + nums[j] == target." },
      { name: "One-Pass Hash Map", timeComplexity: "O(n)", spaceComplexity: "O(n)", summary: "Scan once, checking if (target - nums[i]) is already stored before recording nums[i] -> i." }
    ],
    commonMistakes: [
      "Reusing the same element twice (e.g., nums = [3, 3], target = 6) by inserting into the lookup before checking for its complement.",
      "Returning the element values instead of their zero-based indices.",
      "Sorting the array in place, which destroys the original indices."
    ],
    draftHints: {
      1: "Your code likely fails when two identical values are needed to hit the target, or times out on inputs near ten thousand elements. Make sure an element is never paired with itself and avoid repeated scans.",
      2: "For any number you examine, you already know the exact partner value needed to reach the target. How can you remember previously seen numbers and their positions so you spot a match right away?",
      3: "Use a hash map to store seen numbers mapped to their indices, reducing lookups to O(1) and bringing total runtime to O(n) for n up to 10^4.",
      4: "Look up the complement (target minus current element) before inserting the current element into your table. Checking first prevents pairing an index with itself on duplicate numbers.",
      5: "Create an empty value-to-index lookup table and scan the array from left to right. At each index, subtract the current number from the target; if that difference is already in the table, return its stored index and the current index, otherwise store the current number with its index."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<int> twoSum(std::vector<int>& nums, int target) {\n        std::unordered_map<int, int> seen;\n        for (int i = 0; i < (int)nums.size(); ++i) {\n            int comp = target - nums[i];\n            if (seen.count(comp)) return {seen[comp], i};\n            seen[nums[i]] = i;\n        }\n        return {};\n    }\n};`
    }
  },
  2: {
    title: "Add Two Numbers",
    keyIdea: "Because digits are stored in reverse order starting from the ones place, simulate grade-school addition node by node from head to tail while carrying overflow forward.",
    approaches: [
      { name: "Iterative Traversal with Dummy Head", timeComplexity: "O(max(m, n))", spaceComplexity: "O(max(m, n))", summary: "Advance through both lists simultaneously, summing available digits plus carry and appending a node for sum % 10." }
    ],
    commonMistakes: [
      "Forgetting to create an extra trailing node when carry > 0 after both lists end (e.g., 99 + 1).",
      "Dereferencing a null pointer when one list is shorter than the other.",
      "Converting the linked lists into integers, which overflows 64-bit types when lists have up to 100 nodes."
    ],
    draftHints: {
      1: "Your solution likely crashes when the two inputs have different lengths, or drops the final digit when the last addition produces a carry. Check how shorter inputs and leftover carries are handled.",
      2: "Since the head of each list holds the ones digit, moving forward aligns place values naturally. How can you mimic pencil-and-paper addition while passing any overflow to the next position?",
      3: "Use iterative linked list traversal with a dummy head node and a carry variable, processing each node once in O(max(m, n)) time without risking integer overflow.",
      4: "Continue looping as long as either list still has nodes or a non-zero carry remains, treating any exhausted list's digit as zero. A common mistake is stopping as soon as the shorter list ends.",
      5: "Create a dummy head node, a tail pointer at that dummy node, and a carry set to zero. While either list pointer is non-null or carry is non-zero, add the carry plus any available node values, attach a new node with the sum modulo 10, update carry to integer division by 10, and advance any non-null list pointers."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {\n        ListNode dummy(0);\n        ListNode* curr = &dummy;\n        int carry = 0;\n        while (l1 || l2 || carry) {\n            int sum = carry + (l1 ? l1->val : 0) + (l2 ? l2->val : 0);\n            carry = sum / 10;\n            curr->next = new ListNode(sum % 10);\n            curr = curr->next;\n            if (l1) l1 = l1->next;\n            if (l2) l2 = l2->next;\n        }\n        return dummy.next;\n    }\n};`
    }
  },
  3: {
    title: "Longest Substring Without Repeating Characters",
    keyIdea: "Maintain a contiguous window of unique characters; whenever a duplicate enters on the right, advance the left boundary past its previous occurrence.",
    approaches: [
      { name: "Sliding Window with Last-Seen Index", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Expand the right pointer and jump the left pointer to max(left, lastSeen[s[right]] + 1) on repeats." }
    ],
    commonMistakes: [
      "Moving the left boundary backward when seeing a duplicate that appeared before the current window's start (e.g., 'abba').",
      "Resetting the entire window instead of sliding past the duplicate, missing valid overlapping substrings.",
      "Assuming only lowercase letters appear when spaces, digits, and symbols are valid inputs."
    ],
    draftHints: {
      1: "Your code likely fails on overlapping repeats like 'abba' or 'dvdf' because the start position jumps backward or discards valid characters. Also check empty strings and spaces.",
      2: "When a character repeats inside your current valid segment, no substring starting at or before that earlier copy can extend further without duplicating it. How can you shift your start position forward instead of restarting?",
      3: "Use the sliding window pattern paired with a hash map or 256-slot ASCII table to achieve O(n) time for strings up to 50,000 characters.",
      4: "Update the window's left edge using the maximum of its current position and one past the character's last-seen index. Taking the maximum prevents stale characters outside the current window from pulling the left edge backward.",
      5: "Initialize a left index at zero, best length at zero, and a last-seen index table initialized to minus one. For each right index, if the current character was last seen at or after left, move left to that index plus one, then record the current index and update the maximum window length."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int lengthOfLongestSubstring(std::string s) {\n        std::vector<int> last(256, -1);\n        int left = 0, best = 0;\n        for (int right = 0; right < (int)s.size(); ++right) {\n            unsigned char c = s[right];\n            if (last[c] >= left) left = last[c] + 1;\n            last[c] = right;\n            best = std::max(best, right - left + 1);\n        }\n        return best;\n    }\n};`
    }
  },
  4: {
    title: "Median of Two Sorted Arrays",
    keyIdea: "Partition both sorted arrays into left and right halves of equal total size so that every element on the left is less than or equal to every element on the right.",
    approaches: [
      { name: "Binary Search on Smaller Partition", timeComplexity: "O(log(min(m, n)))", spaceComplexity: "O(1)", summary: "Binary search the cut index in the shorter array, derive the complementary cut in the longer array, and verify boundary inequalities." }
    ],
    commonMistakes: [
      "Binary searching on the longer array instead of the shorter one, causing out-of-bounds indices in the second array.",
      "Failing to use negative and positive infinity sentinels when a cut sits at index 0 or the end of an array.",
      "Using integer division instead of floating-point division when averaging the two middle values for even total lengths."
    ],
    draftHints: {
      1: "Your solution likely fails when one array is empty, when all elements of one array precede the other, or violates the logarithmic runtime requirement. Check edge cuts at index zero and array length.",
      2: "Finding the median means splitting all combined numbers into two equal halves where the largest left value is at most the smallest right value. Once you pick how many items come from the first array's left side, isn't the second array's split fixed?",
      3: "Apply binary search on the partition index of the smaller array to meet the strict O(log(m + n)) complexity requirement.",
      4: "Always search the shorter array so the derived cut in the longer array stays in bounds, and use infinity sentinels for empty left or right partitions. Avoid integer division when averaging the two center elements on even total lengths.",
      5: "Ensure the first array is the shorter one, then binary search its cut index from zero to its length while setting the second array's cut to half the combined length plus one minus the first cut. When both left boundary elements are at most the opposite right boundary elements, return the larger left element for odd total length or the floating-point average of max left and min right for even length; otherwise shift the search range."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    double findMedianSortedArrays(std::vector<int>& nums1, std::vector<int>& nums2) {\n        if (nums1.size() > nums2.size()) return findMedianSortedArrays(nums2, nums1);\n        int m = nums1.size(), n = nums2.size(), lo = 0, hi = m;\n        while (lo <= hi) {\n            int i = (lo + hi) / 2, j = (m + n + 1) / 2 - i;\n            int L1 = (i == 0) ? INT_MIN : nums1[i - 1], R1 = (i == m) ? INT_MAX : nums1[i];\n            int L2 = (j == 0) ? INT_MIN : nums2[j - 1], R2 = (j == n) ? INT_MAX : nums2[j];\n            if (L1 <= R2 && L2 <= R1) {\n                if ((m + n) % 2 == 0) return (std::max(L1, L2) + std::min(R1, R2)) / 2.0;\n                return std::max(L1, L2);\n            } else if (L1 > R2) hi = i - 1;\n            else lo = i + 1;\n        }\n        return 0.0;\n    }\n};`
    }
  },
  5: {
    title: "Longest Palindromic Substring",
    keyIdea: "Every palindrome mirrors around a centerâ€”either a single character (odd length) or the gap between two adjacent characters (even length)â€”giving 2n - 1 centers to expand from.",
    approaches: [
      { name: "Expand Around Center", timeComplexity: "O(n^2)", spaceComplexity: "O(1)", summary: "Expand outward from every single character and every adjacent pair while characters match." },
      { name: "2D Dynamic Programming", timeComplexity: "O(n^2)", spaceComplexity: "O(n^2)", summary: "Compute dp[i][j] = (s[i] == s[j] && dp[i+1][j-1]) by increasing substring length." }
    ],
    commonMistakes: [
      "Only expanding from single characters and missing even-length palindromes like 'bb' in 'cbbd'.",
      "Off-by-one length calculation after the expansion loop steps one position past both valid ends.",
      "Extracting substrings inside the inner loop, turning O(n^2) into O(n^3)."
    ],
    draftHints: {
      1: "Your solution likely misses even-length palindromes like 'bb' in 'cbbd', or has an off-by-one length error when recording the best substring. Check single-character inputs too.",
      2: "Rather than testing all pairs of endpoints inward, think about how a palindrome grows symmetrically outward from its middle. How many distinct middle positions exist in a string of length n?",
      3: "Use the two-pointers expand-around-center approach, which runs in O(n^2) time and O(1) space for n <= 1000.",
      4: "Run two outward expansions at each index: one starting at the character itself for odd lengths, and one starting at the character and its right neighbor for even lengths. Remember that when expansion stops, both pointers sit one step outside the valid palindrome.",
      5: "Track the best start index and maximum length, initially zero and one. For every index in the string, expand outward while left and right stay in bounds and matchâ€”once from (i, i) and once from (i, i + 1)â€”updating the best start and length whenever a longer span is found before returning that slice."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::string longestPalindrome(std::string s) {\n        int n = s.size(), start = 0, maxLen = 1;\n        auto expand = [&](int l, int r) {\n            while (l >= 0 && r < n && s[l] == s[r]) { --l; ++r; }\n            if (r - l - 1 > maxLen) { maxLen = r - l - 1; start = l + 1; }\n        };\n        for (int i = 0; i < n; ++i) { expand(i, i); expand(i, i + 1); }\n        return s.substr(start, maxLen);\n    }\n};`
    }
  },
  6: {
    title: "Zigzag Conversion",
    keyIdea: "Simulate placing characters into row buckets by bouncing a row pointer down from 0 to numRows - 1 and back up to 0, then concatenate the rows.",
    approaches: [
      { name: "Row Bucket Simulation", timeComplexity: "O(n)", spaceComplexity: "O(n)", summary: "Append each character to its current row string and reverse direction at row 0 and row numRows - 1." }
    ],
    commonMistakes: [
      "Failing to handle numRows == 1 or numRows >= s.length(), causing out-of-bounds indexing.",
      "Flipping direction one step too early or late at the boundary rows.",
      "Allocating an entire 2D grid of width n and wasting time scanning empty cells."
    ],
    draftHints: {
      1: "Your code likely crashes when numRows is 1, or misplaces characters immediately after turning around at the top or bottom row. Check edge cases where numRows is 1 or larger than the string.",
      2: "Horizontal column positions do not matter when reading left-to-right across each rowâ€”only which row each character belongs to. How does the row index change as you step through the string character by character?",
      3: "Use a linear simulation with an array of row strings, achieving O(n) time and O(n) space for n <= 1000.",
      4: "Maintain a current row index and a step direction (+1 or -1) that reverses whenever the row reaches 0 or numRows - 1. Guard numRows == 1 upfront so the row index never goes out of bounds.",
      5: "If numRows is 1 or at least the string length, return the input string immediately. Otherwise, create a list of empty row strings, start at row zero moving downward, append each character to its current row, flip direction at row zero or the bottom row, and concatenate all rows at the end."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::string convert(std::string s, int numRows) {\n        if (numRows == 1 || numRows >= (int)s.size()) return s;\n        std::vector<std::string> rows(numRows);\n        int r = 0, step = 1;\n        for (char c : s) {\n            rows[r].push_back(c);\n            if (r == 0) step = 1;\n            else if (r == numRows - 1) step = -1;\n            r += step;\n        }\n        std::string ans;\n        for (auto& row : rows) ans += row;\n        return ans;\n    }\n};`
    }
  },
  7: {
    title: "Reverse Integer",
    keyIdea: "Peel off digits from right to left using modulo 10 and division by 10, checking before multiplying by 10 whether the accumulated value would overflow signed 32-bit bounds.",
    approaches: [
      { name: "Digit Pop-and-Push with Pre-Overflow Guard", timeComplexity: "O(log10(|x|))", spaceComplexity: "O(1)", summary: "Extract x % 10 and guard against INT_MAX / 10 and INT_MIN / 10 before updating rev = rev * 10 + digit." }
    ],
    commonMistakes: [
      "Using a 64-bit integer when the environment forbids storing 64-bit integers.",
      "Checking for overflow after multiplying by 10, which already causes signed overflow.",
      "Forgetting the last-digit tie-breaker (> 7 for positive, < -8 for negative) when rev equals bound / 10."
    ],
    draftHints: {
      1: "Your solution likely overflows on inputs whose reversed digits exceed 2,147,483,647 or fall below -2,147,483,648, or mishandles negative inputs. Remember 64-bit integer types are disallowed.",
      2: "You can extract the rightmost digit using remainder by 10 and shift existing digits left by multiplying by 10. How can you tell one step before multiplying that the next value will exceed the 32-bit limit?",
      3: "Use pure 32-bit integer arithmetic with pre-multiplication boundary checks, running in O(log10(x)) time and O(1) space.",
      4: "Compare the reversed accumulator against max-int divided by 10 and min-int divided by 10 before multiplying by 10, also checking if the incoming digit exceeds 7 or is less than -8 on exact ties.",
      5: "Initialize a reversed result to zero and loop while the input is non-zero. Extract the last digit with remainder by 10 and divide the input by 10; if the result is beyond the 32-bit bound divided by 10 (or on the boundary with digit above 7 or below -8), return zero, otherwise multiply the result by 10 and add the digit."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int reverse(int x) {\n        int rev = 0;\n        while (x != 0) {\n            int d = x % 10;\n            x /= 10;\n            if (rev > INT_MAX / 10 || (rev == INT_MAX / 10 && d > 7)) return 0;\n            if (rev < INT_MIN / 10 || (rev == INT_MIN / 10 && d < -8)) return 0;\n            rev = rev * 10 + d;\n        }\n        return rev;\n    }\n};`
    }
  },
  8: {
    title: "String to Integer (atoi)",
    keyIdea: "Scan the string linearly through four ordered phases: leading spaces, at most one sign, contiguous digits with 32-bit clamping, and immediate stop on any non-digit.",
    approaches: [
      { name: "Linear State-Machine Scan", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Advance a single index through spaces, optional sign, and digits while clamping on overflow." }
    ],
    commonMistakes: [
      "Accepting multiple signs like '+-12' instead of stopping immediately after the first sign.",
      "Skipping spaces after a sign or between digits instead of stopping at the first non-digit.",
      "Clamping after signed integer overflow has already occurred."
    ],
    draftHints: {
      1: "Your code likely fails on multiple signs like '+-12', trailing text like '4193 with words', or huge numbers that must clamp to [-2147483648, 2147483647]. Check each parsing step in order.",
      2: "Treat parsing as a strict one-way walk from left to right: skip leading spaces first, read at most one sign second, and read digits third. What should happen the moment any non-digit appears?",
      3: "Use a single-pass linear scan (finite state machine) in O(n) time and O(1) space.",
      4: "Check whether adding the next digit would exceed the 32-bit bound before updating the positive accumulator, clamping immediately to the max or min 32-bit value. Do not skip spaces once a sign or digit has been seen.",
      5: "Advance an index past leading spaces, then check for at most one '+' or '-' to set the sign. Loop while the current character is a digit: convert it, clamp immediately to the 32-bit max or min if the accumulator would overflow, update the accumulator, and return the signed result."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int myAtoi(std::string s) {\n        int i = 0, n = s.size(), sign = 1, res = 0;\n        while (i < n && s[i] == ' ') ++i;\n        if (i < n && (s[i] == '+' || s[i] == '-')) { if (s[i++] == '-') sign = -1; }\n        while (i < n && s[i] >= '0' && s[i] <= '9') {\n            int d = s[i++] - '0';\n            if (res > (INT_MAX - d) / 10) return sign == 1 ? INT_MAX : INT_MIN;\n            res = res * 10 + d;\n        }\n        return res * sign;\n    }\n};`
    }
  },
  9: {
    title: "Palindrome Number",
    keyIdea: "Negative numbers and non-zero multiples of 10 cannot be palindromes; for all others, reverse only the right half of the digits and compare it with the remaining left half.",
    approaches: [
      { name: "Half-Number Reversal", timeComplexity: "O(log10(x))", spaceComplexity: "O(1)", summary: "Reverse digits from right to left until the reversed half is at least the remaining original number." }
    ],
    commonMistakes: [
      "Failing to reject positive multiples of 10 (like 10 or 100) upfront before half-reversal.",
      "Reversing the entire integer and overflowing 32-bit signed integers.",
      "Forgetting to divide the reversed half by 10 when checking odd-length palindromes like 121."
    ],
    draftHints: {
      1: "Your solution likely overflows on large 10-digit non-palindromes, or returns true for multiples of 10 like 10 or 100. Check negative numbers, trailing zeros, and odd-length inputs.",
      2: "If you transfer digits one by one from the right end of the original number into a reversed number, how do you know you have reached the exact midpoint without reversing the whole number?",
      3: "Use half-number integer arithmetic in O(log10(x)) time and O(1) space, avoiding string allocation and 32-bit overflow.",
      4: "Filter out negative numbers and non-zero multiples of 10 upfront, then stop reversing once the reversed half is at least the remaining number. For odd-digit numbers, drop the middle digit by dividing the reversed half by 10.",
      5: "Return false if x is negative or ends in zero while being non-zero. Otherwise, repeatedly append x modulo 10 to a reversed half and divide x by 10 until the reversed half is at least x, then return true if x equals the reversed half or the reversed half divided by 10."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    bool isPalindrome(int x) {\n        if (x < 0 || (x % 10 == 0 && x != 0)) return false;\n        int rev = 0;\n        while (x > rev) { rev = rev * 10 + x % 10; x /= 10; }\n        return x == rev || x == rev / 10;\n    }\n};`
    }
  },
  10: {
    title: "Regular Expression Matching",
    keyIdea: "When the next pattern token is '*', either skip the 'char*' pair completely (zero uses) or, if the current characters match, consume one character from the string while staying at '*'.",
    approaches: [
      { name: "2D Bottom-Up Dynamic Programming", timeComplexity: "O(m * n)", spaceComplexity: "O(m * n)", summary: "Compute dp[i][j] indicating whether prefix s[0..i-1] matches p[0..j-1]." }
    ],
    commonMistakes: [
      "Treating '*' as a standalone wildcard instead of modifying the preceding character.",
      "Forgetting to initialize the empty-string row dp[0][j] for patterns like 'a*b*'.",
      "Using unmemoized recursion and timing out on inputs with repeated 'a*' segments."
    ],
    draftHints: {
      1: "Your code likely fails when a pattern like 'a*b*' must match an empty string, or times out on repeated 'a*' segments. Check how '*' binds to the character right before it.",
      2: "A star attaches to the preceding symbol and offers two choices: ignore that pair completely, or match one character and keep the star active. How can you cache prefix results so overlapping choices are never recomputed?",
      3: "Use 2D dynamic programming (or memoized recursion) over string and pattern prefixes, running in O(m * n) time within the length <= 20 constraint.",
      4: "Initialize the empty-string row so any 'x*' pair can inherit a match from two columns earlier, and combine the zero-use and one-or-more-use transitions whenever the pattern has '*'. Never evaluate '*' independently of its preceding character.",
      5: "Build a boolean table of size (m + 1) by (n + 1) with (0, 0) true, and set row 0 at any '*' to copy from two columns left. Fill each remaining cell: if the pattern character is '*', set it true if skipping two pattern characters works or if the preceding pattern token matches the current string character and the cell directly above is true; otherwise require a direct or dot match plus the top-left diagonal cell."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    bool isMatch(std::string s, std::string p) {\n        int m = s.size(), n = p.size();\n        std::vector<std::vector<bool>> dp(m + 1, std::vector<bool>(n + 1, false));\n        dp[0][0] = true;\n        for (int j = 2; j <= n; ++j) if (p[j - 1] == '*') dp[0][j] = dp[0][j - 2];\n        for (int i = 1; i <= m; ++i) {\n            for (int j = 1; j <= n; ++j) {\n                if (p[j - 1] == '*') {\n                    dp[i][j] = dp[i][j - 2] || ((p[j - 2] == '.' || p[j - 2] == s[i - 1]) && dp[i - 1][j]);\n                } else if (p[j - 1] == '.' || p[j - 1] == s[i - 1]) {\n                    dp[i][j] = dp[i - 1][j - 1];\n                }\n            }\n        }\n        return dp[m][n];\n    }\n};`
    }
  },
  11: {
    title: "Container With Most Water",
    keyIdea: "Start with the widest container at both ends; since moving inward always shrinks width, only moving the shorter line inward can possibly yield a taller bottleneck and larger area.",
    approaches: [
      { name: "Opposite-End Two Pointers", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Start at 0 and n - 1, update max area, and advance whichever pointer has the smaller height." }
    ],
    commonMistakes: [
      "Moving the taller pointer inward instead of the shorter pointer.",
      "Using an O(n^2) nested loop and getting TLE when n reaches 10^5.",
      "Subtracting intermediate bar heights as if trapping rain water."
    ],
    draftHints: {
      1: "Your solution likely times out on large arrays up to 100,000 elements, or misses the optimal pair by moving the taller boundary inward. Note that interior bars do not reduce the container's volume.",
      2: "The area between two lines is governed by the shorter height times their horizontal gap. Starting from the outermost lines, why can moving the taller line inward never improve the area?",
      3: "Use the opposite-end two-pointers pattern to achieve O(n) time and O(1) space for n <= 10^5.",
      4: "At each step, compute the area from the current boundaries and advance only the pointer at the shorter height. Moving the taller pointer is a common mistake that discards the best bottleneck.",
      5: "Set a left pointer at 0, a right pointer at the last index, and best area to 0. While left is less than right, multiply the distance between them by the smaller of their two heights, update best area if larger, and advance left if its height is smaller than right's, otherwise move right inward."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int maxArea(std::vector<int>& height) {\n        int l = 0, r = (int)height.size() - 1, best = 0;\n        while (l < r) {\n            best = std::max(best, (r - l) * std::min(height[l], height[r]));\n            if (height[l] < height[r]) ++l;\n            else --r;\n        }\n        return best;\n    }\n};`
    }
  },
  12: {
    title: "Integer to Roman",
    keyIdea: "Include the six subtractive pairs (CM, CD, XC, XL, IX, IV) directly inside a descending table of Roman symbols so greedy subtraction works cleanly from largest to smallest.",
    approaches: [
      { name: "Greedy Descending Value-Symbol Table", timeComplexity: "O(1)", spaceComplexity: "O(1)", summary: "Iterate over 13 descending value-symbol pairs, subtracting value and appending symbol while num >= value." }
    ],
    commonMistakes: [
      "Writing tangled conditional branches for 4s and 9s instead of including IV, IX, XL, XC, CD, and CM in the table.",
      "Using an 'if' instead of a 'while' loop for repeatable symbols like M, C, X, and I.",
      "Ordering the lookup table ascending instead of descending."
    ],
    draftHints: {
      1: "Your code likely fails on digits with 4 or 9 (such as 40, 90, or 3749), or emits only a single 'M' when multiple thousands are needed. Check repeated symbols and subtractive cases.",
      2: "If you include the six subtractive pairs (like 900 and 4) alongside the seven standard numerals, converting any number reduces to repeatedly subtracting the largest value that fits. What order should you check those values in?",
      3: "Use a greedy algorithm with a fixed 13-entry descending lookup table, running in O(1) time and O(1) space since num <= 3999.",
      4: "List all 13 values from 1000 down to 1 and use an inner while loop rather than a single if check so repeatable numerals like M or X can be appended multiple times.",
      5: "Create two parallel lists of the 13 values and their Roman strings sorted from 1000 down to 1, and start with an empty result string. Loop through each pair from largest to smallest, and while the remaining number is at least the current value, subtract it from the number and append its Roman string."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::string intToRoman(int num) {\n        int vals[] = {1000,900,500,400,100,90,50,40,10,9,5,4,1};\n        std::string syms[] = {"M","CM","D","CD","C","XC","L","XL","X","IX","V","IV","I"};\n        std::string res;\n        for (int i = 0; i < 13; ++i) {\n            while (num >= vals[i]) { num -= vals[i]; res += syms[i]; }\n        }\n        return res;\n    }\n};`
    }
  },
  13: {
    title: "Roman to Integer",
    keyIdea: "Whenever a Roman numeral has a smaller value than the numeral immediately to its right, subtract its value instead of adding it.",
    approaches: [
      { name: "Single-Pass Lookahead Scan", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "If val(s[i]) < val(s[i+1]), subtract val(s[i]); otherwise add val(s[i])." }
    ],
    commonMistakes: [
      "Reading out of bounds at index i + 1 on the final character.",
      "Manually skipping two indices on subtractive pairs and misaligning subsequent characters.",
      "Omitting or mistyping values for D (500) or M (1000)."
    ],
    draftHints: {
      1: "Your solution likely miscalculates subtractive pairs like 'IV', 'IX', or 'MCMXCIV', or reads out of bounds on the last character. Check how adjacent characters are compared.",
      2: "Roman numerals normally decrease from left to right except when a smaller symbol precedes a larger one to indicate subtraction. How can looking one character ahead decide whether to add or subtract the current symbol?",
      3: "Use a single-pass linear scan with a direct character-to-value mapping, running in O(n) time and O(1) space.",
      4: "Verify that i + 1 is within bounds before comparing the current symbol's value with the next symbol's value, subtracting the current value when it is strictly smaller. Let the loop advance by one step naturally instead of skipping indices.",
      5: "Map each Roman character to its integer value and start a total at zero. Scan the string from left to right: if there is a next character with a strictly larger value than the current character, subtract the current value from total, otherwise add it, and return the final total."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int romanToInt(std::string s) {\n        auto val = [](char c) {\n            if (c=='I') return 1; if (c=='V') return 5; if (c=='X') return 10;\n            if (c=='L') return 50; if (c=='C') return 100; if (c=='D') return 500; return 1000;\n        };\n        int total = 0;\n        for (int i = 0; i < (int)s.size(); ++i) {\n            if (i + 1 < (int)s.size() && val(s[i]) < val(s[i + 1])) total -= val(s[i]);\n            else total += val(s[i]);\n        }\n        return total;\n    }\n};`
    }
  },
  14: {
    title: "Longest Common Prefix",
    keyIdea: "Every valid common prefix must be a prefix of the first string, so scan character column by column across all strings and stop at the first mismatch or string end.",
    approaches: [
      { name: "Vertical Character Scanning", timeComplexity: "O(S)", spaceComplexity: "O(1)", summary: "Check index i of strs[0] against all other strings, returning strs[0].substr(0, i) on the first mismatch." }
    ],
    commonMistakes: [
      "Indexing strs[j][i] without checking if i == strs[j].length(), causing out-of-bounds reads on shorter strings.",
      "Failing when an empty string is present in the array.",
      "Comparing every pair of strings redundantly."
    ],
    draftHints: {
      1: "Your code likely crashes when a later string is shorter than the first string, or mishandles an empty string in the input. Check string lengths before reading a character index.",
      2: "Any prefix shared by all strings must appear at the exact same positions starting from index zero of the first string. How early can you return once any string disagrees at a column?",
      3: "Use vertical string scanning across character columns in O(S) time (total characters) and O(1) extra space for up to 200 strings.",
      4: "Iterate index by index through the first string and verify that every other string has not ended and matches at that position, returning the prefix immediately on the first failure.",
      5: "If the input list is empty return an empty string; otherwise loop over each character index of the first string. For every remaining string, if the current index equals its length or its character differs from the first string's character, return the prefix of the first string up to that index; if all columns match, return the entire first string."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::string longestCommonPrefix(std::vector<std::string>& strs) {\n        if (strs.empty()) return "";\n        for (int i = 0; i < (int)strs[0].size(); ++i) {\n            for (int j = 1; j < (int)strs.size(); ++j) {\n                if (i == (int)strs[j].size() || strs[j][i] != strs[0][i]) return strs[0].substr(0, i);\n            }\n        }\n        return strs[0];\n    }\n};`
    }
  },
  15: {
    title: "3Sum",
    keyIdea: "Sort the array first, fix one element nums[i], and search the remaining suffix for two elements summing to -nums[i] while skipping identical adjacent values to avoid duplicate triplets.",
    approaches: [
      { name: "Sorting + Two Pointers", timeComplexity: "O(n^2)", spaceComplexity: "O(1)", summary: "Sort nums, fix i from 0 to n - 3, and move left/right pointers inward while skipping duplicates." }
    ],
    commonMistakes: [
      "Including duplicate triplets when the input contains repeated values.",
      "Using an O(n^3) triple loop and timing out when n approaches 3000.",
      "Skipping duplicate pointers before recording the valid triplet rather than after."
    ],
    draftHints: {
      1: "Your solution likely outputs duplicate triplets on inputs with repeated values, or times out with an O(n^3) loop when n reaches 3,000. Check how duplicate values are skipped.",
      2: "If you order the numbers from smallest to largest and lock in the first element of a triplet, finding the other two becomes a balanced search from both ends. How does ordering also make duplicate triplets easy to skip?",
      3: "Combine sorting with the two-pointers pattern to achieve O(n^2) time without extra hash set memory for n <= 3000.",
      4: "Skip duplicate values for the outer fixed index and advance both inward pointers past identical numbers right after recording a valid triplet. You can also stop early once the fixed number becomes strictly positive.",
      5: "Sort the array in ascending order and loop index i from 0 to n - 3, breaking if the current value is positive and skipping if it matches the previous value. Set left to i + 1 and right to n - 1, moving left up when the sum is below zero, right down when above zero, and on zero sum recording the triplet and skipping duplicate values on both sides."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<std::vector<int>> threeSum(std::vector<int>& nums) {\n        std::sort(nums.begin(), nums.end());\n        std::vector<std::vector<int>> res;\n        int n = nums.size();\n        for (int i = 0; i < n - 2 && nums[i] <= 0; ++i) {\n            if (i > 0 && nums[i] == nums[i - 1]) continue;\n            int l = i + 1, r = n - 1;\n            while (l < r) {\n                int s = nums[i] + nums[l] + nums[r];\n                if (s < 0) ++l;\n                else if (s > 0) --r;\n                else {\n                    res.push_back({nums[i], nums[l], nums[r]});\n                    while (l < r && nums[l] == nums[l + 1]) ++l;\n                    while (l < r && nums[r] == nums[r - 1]) --r;\n                    ++l; --r;\n                }\n            }\n        }\n        return res;\n    }\n};`
    }
  },
  16: {
    title: "3Sum Closest",
    keyIdea: "Sort the array, fix one element, and move two inward pointers across the remaining suffix while tracking whichever triplet sum minimizes |sum - target|.",
    approaches: [
      { name: "Sorting + Two Pointers", timeComplexity: "O(n^2)", spaceComplexity: "O(1)", summary: "Sort nums, fix index i, and move left/right inward based on whether the triplet sum is less than or greater than target." }
    ],
    commonMistakes: [
      "Initializing the closest sum to INT_MAX, which overflows when subtracting a negative target.",
      "Returning the absolute difference instead of the triplet sum itself.",
      "Stopping at the first local improvement instead of scanning the full suffix."
    ],
    draftHints: {
      1: "Your code likely returns the distance to target instead of the sum itself, or overflows when initializing the best sum with a huge constant on negative targets. Check exact-match cases too.",
      2: "Once the array is ordered and one element is fixed, moving the lower pointer right increases the sum while moving the upper pointer left decreases it. How does comparing the current sum with target guide which pointer to move?",
      3: "Use sorting paired with two pointers, running in O(n^2) time and O(1) extra space for n <= 500.",
      4: "Seed the closest sum with the sum of the first three sorted elements rather than a sentinel constant so absolute differences never overflow, and return immediately if an exact match is found.",
      5: "Sort the array and set the closest sum to the sum of its first three elements. For each index i from 0 to n - 3, place left at i + 1 and right at n - 1: compute the three-element sum, update closest if its distance to target is smaller, return immediately on an exact match, and increment left if the sum is below target or decrement right otherwise."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int threeSumClosest(std::vector<int>& nums, int target) {\n        std::sort(nums.begin(), nums.end());\n        int n = nums.size(), best = nums[0] + nums[1] + nums[2];\n        for (int i = 0; i < n - 2; ++i) {\n            int l = i + 1, r = n - 1;\n            while (l < r) {\n                int s = nums[i] + nums[l] + nums[r];\n                if (std::abs(s - target) < std::abs(best - target)) best = s;\n                if (s < target) ++l;\n                else if (s > target) --r;\n                else return s;\n            }\n        }\n        return best;\n    }\n};`
    }
  },
  17: {
    title: "Letter Combinations of a Phone Number",
    keyIdea: "Explore one digit position per recursion depth using a fixed keypad mapping, building a partial string and backtracking after each letter choice.",
    approaches: [
      { name: "Backtracking (DFS)", timeComplexity: "O(4^n * n)", spaceComplexity: "O(n)", summary: "Branch over all letters mapped to digits[idx] and record the string when idx == digits.size()." }
    ],
    commonMistakes: [
      "Returning [''] instead of [] when the input string digits is empty.",
      "Misaligning the 4-letter mappings for digits '7' (pqrs) and '9' (wxyz).",
      "Forgetting to remove the last character after returning from a recursive call."
    ],
    draftHints: {
      1: "Your solution likely returns a list with an empty string instead of an empty list when digits is empty, or misaligns letters on digits 7 and 9 which each have four letters. Check empty input and keypad mappings.",
      2: "Each digit selects one character independently from its small letter group, forming a tree of choices whose depth equals the input length. How can you build a candidate string step by step and undo the last choice when returning?",
      3: "Use backtracking (depth-first search) with a keypad lookup array, which easily handles digits.length <= 4.",
      4: "Handle the empty-string edge case before starting recursion, double-check that digits 7 and 9 map to four letters each, and pop the appended character after each recursive branch.",
      5: "If the input string is empty return an empty list; otherwise define the keypad mapping for digits 2 through 9 and start a recursive helper at index 0 with an empty path. When the index reaches the input length, add the path to the results; otherwise loop over the letters for the current digit, append each letter, recurse to the next index, and remove the letter afterward."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<std::string> letterCombinations(std::string digits) {\n        if (digits.empty()) return {};\n        std::vector<std::string> pad = {"","","abc","def","ghi","jkl","mno","pqrs","tuv","wxyz"}, res;\n        std::string cur;\n        auto dfs = [&](auto& self, int i) -> void {\n            if (i == (int)digits.size()) { res.push_back(cur); return; }\n            for (char c : pad[digits[i] - '0']) { cur.push_back(c); self(self, i + 1); cur.pop_back(); }\n        };\n        dfs(dfs, 0);\n        return res;\n    }\n};`
    }
  },
  18: {
    title: "4Sum",
    keyIdea: "Sort the array, fix two outer indices i and j while skipping duplicates, and solve the remaining two-element search with inward pointers using 64-bit arithmetic for sums.",
    approaches: [
      { name: "Sorting + Nested Loops + Two Pointers", timeComplexity: "O(n^3)", spaceComplexity: "O(1)", summary: "Fix i and j with duplicate skipping, then scan left/right pointers on j+1..n-1." }
    ],
    commonMistakes: [
      "32-bit integer overflow when summing four numbers up to 10^9.",
      "Emitting duplicate quadruplets when repeated values appear in nums.",
      "Forgetting duplicate checks on the second outer loop j."
    ],
    draftHints: {
      1: "Your solution likely overflows 32-bit integers when adding four large values near 10^9, or outputs duplicate quadruplets on repeated inputs. Check integer widths and duplicate skipping.",
      2: "Just as three-element target sums reduce to two-element searches after fixing one value, fixing two values in an ordered array leaves a two-ended search for the remaining pair. How can you prevent identical values from producing repeat quadruplets?",
      3: "Combine sorting with two nested loops and opposite-end two pointers, running in O(n^3) time for n <= 200.",
      4: "Cast element additions to a 64-bit integer type so four values up to 10^9 never overflow, and skip consecutive duplicate elements at both outer indices as well as both inward pointers.",
      5: "Sort the array and loop i from 0 to n - 4 (skipping duplicates), then loop j from i + 1 to n - 3 (also skipping duplicates). Set left to j + 1 and right to n - 1, compute the four-element sum in 64-bit arithmetic, advance left if too small, move right down if too large, and on exact match record the quadruplet and skip duplicate values on both sides."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<std::vector<int>> fourSum(std::vector<int>& nums, int target) {\n        std::sort(nums.begin(), nums.end());\n        std::vector<std::vector<int>> res;\n        int n = nums.size();\n        for (int i = 0; i < n - 3; ++i) {\n            if (i > 0 && nums[i] == nums[i - 1]) continue;\n            for (int j = i + 1; j < n - 2; ++j) {\n                if (j > i + 1 && nums[j] == nums[j - 1]) continue;\n                int l = j + 1, r = n - 1;\n                while (l < r) {\n                    long long s = (long long)nums[i] + nums[j] + nums[l] + nums[r];\n                    if (s < target) ++l;\n                    else if (s > target) --r;\n                    else {\n                        res.push_back({nums[i], nums[j], nums[l], nums[r]});\n                        while (l < r && nums[l] == nums[l + 1]) ++l;\n                        while (l < r && nums[r] == nums[r - 1]) --r;\n                        ++l; --r;\n                    }\n                }\n            }\n        }\n        return res;\n    }\n};`
    }
  },
  19: {
    title: "Remove Nth Node From End of List",
    keyIdea: "Maintain a fixed gap of n nodes between two pointers; when the leading pointer reaches the end, the trailing pointer sits right before the node to remove.",
    approaches: [
      { name: "One-Pass Fast/Slow Pointers with Dummy Node", timeComplexity: "O(L)", spaceComplexity: "O(1)", summary: "Advance fast n + 1 steps from a dummy node, then move fast and slow together until fast is null." }
    ],
    commonMistakes: [
      "Crashing when removing the head node (i.e., when n equals the list length).",
      "Stopping the trailing pointer on the target node instead of its predecessor.",
      "Off-by-one step count when separating the two pointers."
    ],
    draftHints: {
      1: "Your code likely crashes when removing the very first node of the list (such as a 1-node list with n = 1), or deletes the node right after the intended target. Check head removal and pointer spacing.",
      2: "If two runners walk down the list separated by a fixed gap of n steps, where is the trailing runner standing at the exact moment the leading runner steps off the end?",
      3: "Use the fast-and-slow two-pointers technique anchored at a dummy node before the head, completing in a single O(L) pass and O(1) space.",
      4: "Attach a dummy node before the head so removing the original head works identically to removing any interior node, and advance the fast pointer n + 1 steps ahead so slow stops directly before the target node.",
      5: "Create a dummy node pointing to head, and set both fast and slow pointers to the dummy node. Advance fast forward n + 1 times, then move both fast and slow together one step at a time until fast becomes null; finally bypass the target node by setting slow's next pointer to slow's next-next node and return dummy's next pointer."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    ListNode* removeNthFromEnd(ListNode* head, int n) {\n        ListNode dummy(0);\n        dummy.next = head;\n        ListNode *fast = &dummy, *slow = &dummy;\n        for (int i = 0; i <= n; ++i) fast = fast->next;\n        while (fast) { fast = fast->next; slow = slow->next; }\n        slow->next = slow->next->next;\n        return dummy.next;\n    }\n};`
    }
  },
  20: {
    title: "Valid Parentheses",
    keyIdea: "The most recently opened bracket must always be the very next bracket closed, following Last-In, First-Out order.",
    approaches: [
      { name: "Stack Matching", timeComplexity: "O(n)", spaceComplexity: "O(n)", summary: "Push opening brackets (or their expected closing brackets) onto a stack and verify matches on closing brackets." }
    ],
    commonMistakes: [
      "Popping from an empty stack when a closing bracket appears with no matching opening bracket (e.g., ']').",
      "Returning true at the end when unclosed opening brackets still remain (e.g., '(((').",
      "Using simple counters instead of tracking bracket nesting order (failing on '([)]')."
    ],
    draftHints: {
      1: "Your solution likely crashes when a closing bracket appears first (like ']'), returns true for unclosed brackets (like '(('), or falsely accepts interleaved brackets like '([)]'. Check empty-stack and leftover cases.",
      2: "Whenever you see a closing bracket, it must pair with the most recent unmatched opening bracket rather than an earlier one. What kind of Last-In, First-Out tracking enforces proper nesting?",
      3: "Use a stack to track unmatched opening brackets in O(n) time and O(n) space for strings up to 10^4 characters.",
      4: "Always verify that the stack is non-empty before inspecting or popping its top on a closing bracket, and ensure the stack is completely empty after scanning the entire string.",
      5: "Initialize an empty character stack and iterate through each character in the string. If it is an opening bracket, push it (or its matching closing bracket) onto the stack; if it is a closing bracket, return false if the stack is empty or the top does not match, otherwise pop the top, and finally return whether the stack is empty."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    bool isValid(std::string s) {\n        std::stack<char> st;\n        for (char c : s) {\n            if (c == '(') st.push(')');\n            else if (c == '{') st.push('}');\n            else if (c == '[') st.push(']');\n            else {\n                if (st.empty() || st.top() != c) return false;\n                st.pop();\n            }\n        }\n        return st.empty();\n    }\n};`
    }
  },
  21: {
    title: "Merge Two Sorted Lists",
    keyIdea: "Repeatedly attach whichever current head node has the smaller value onto a growing output list until one input list runs out, then splice the remainder directly.",
    approaches: [
      { name: "Iterative Merge with Dummy Node", timeComplexity: "O(m + n)", spaceComplexity: "O(1)", summary: "Use a dummy head and tail pointer, splicing the smaller current node at each step." }
    ],
    commonMistakes: [
      "Losing the head of the merged list by advancing the head pointer instead of a moving tail pointer.",
      "Failing to handle when one or both input lists are initially null.",
      "Looping one node at a time over the remaining list instead of attaching its head in O(1)."
    ],
    draftHints: {
      1: "Your code likely fails when one or both input lists are empty, or loses the start of the merged list while advancing pointers. Check null inputs and pointer updates.",
      2: "Because both chains are already sorted, the smallest remaining node overall must be at the front of one of the two chains. How can you splice the smaller front node onto a growing chain without losing your anchor?",
      3: "Use iterative linked list pointer splicing with a dummy head node, running in O(m + n) time and O(1) extra space.",
      4: "Use a dummy node to anchor the start of the merged chain and advance a separate tail pointer; once either list becomes null, attach the non-null remainder directly.",
      5: "Create a dummy node and a tail pointer initialized to it. While both list1 and list2 are non-null, attach the node with the smaller value to tail's next pointer, advance that list pointer, and advance tail; after the loop, attach whichever list is still non-null to tail's next pointer and return dummy's next pointer."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {\n        ListNode dummy(0);\n        ListNode* tail = &dummy;\n        while (list1 && list2) {\n            if (list1->val <= list2->val) { tail->next = list1; list1 = list1->next; }\n            else { tail->next = list2; list2 = list2->next; }\n            tail = tail->next;\n        }\n        tail->next = list1 ? list1 : list2;\n        return dummy.next;\n    }\n};`
    }
  },
  22: {
    title: "Generate Parentheses",
    keyIdea: "Build strings character by character while keeping counts of open and closed parentheses: you may add '(' whenever open < n, and you may add ')' whenever close < open.",
    approaches: [
      { name: "Constrained Backtracking", timeComplexity: "O(4^n / sqrt(n))", spaceComplexity: "O(n)", summary: "Recursively append '(' if open < n and ')' if close < open until length reaches 2n." }
    ],
    commonMistakes: [
      "Allowing close == open before adding ')', which generates invalid prefixes like '())'.",
      "Generating all 2^(2n) strings and validating afterward instead of pruning invalid prefixes early.",
      "Forgetting to backtrack the string buffer when exploring both branches."
    ],
    draftHints: {
      1: "Your solution likely produces invalid combinations like '())(()' by closing more brackets than are currently open, or wastes time generating invalid strings. Check the rule for adding a closing parenthesis.",
      2: "A prefix can only stay valid if the number of closing parentheses never overtakes the number of opening ones, and opening parentheses never exceed n. How do those two counts tell you which characters are legal next?",
      3: "Use backtracking with open and close counters, generating only valid Catalan-number combinations for n <= 8.",
      4: "Branch on adding '(' only while open < n, and branch on adding ')' only while close < openâ€”never close <= open. Pop the added character after each recursive call.",
      5: "Start a recursive helper with open = 0, close = 0, and an empty current string. When the string length reaches 2 * n, record it in the answer list; otherwise, if open is less than n, append '(', recurse with open + 1, and pop it, and if close is less than open, append ')', recurse with close + 1, and pop it."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<std::string> generateParenthesis(int n) {\n        std::vector<std::string> res;\n        std::string cur;\n        auto dfs = [&](auto& self, int open, int close) -> void {\n            if ((int)cur.size() == 2 * n) { res.push_back(cur); return; }\n            if (open < n) { cur.push_back('('); self(self, open + 1, close); cur.pop_back(); }\n            if (close < open) { cur.push_back(')'); self(self, open, close + 1); cur.pop_back(); }\n        };\n        dfs(dfs, 0, 0);\n        return res;\n    }\n};`
    }
  },
  23: {
    title: "Merge k Sorted Lists",
    keyIdea: "Maintain the current head node of every non-empty list in a min-heap so you can extract the global smallest node and push its successor in O(log k) time.",
    approaches: [
      { name: "Min-Heap (Priority Queue) of List Heads", timeComplexity: "O(N log k)", spaceComplexity: "O(k)", summary: "Push all non-null list heads into a min-heap, pop the smallest node, attach it, and push node->next if non-null." },
      { name: "Divide and Conquer Pairwise Merge", timeComplexity: "O(N log k)", spaceComplexity: "O(1)", summary: "Repeatedly merge pairs of lists in rounds until one merged list remains." }
    ],
    commonMistakes: [
      "Pushing null pointers from empty lists inside the input array into the heap.",
      "Using a max-heap instead of a min-heap due to default comparator ordering.",
      "Merging lists sequentially one by one in O(N * k) time instead of O(N log k)."
    ],
    draftHints: {
      1: "Your solution likely crashes on empty lists inside the input array (such as [[]] or []), or times out when k approaches 10,000 by scanning all list heads linearly. Check null entries and head selection.",
      2: "At every step, the next node in the final chain is the smallest among the k current front nodes. How can you maintain those k candidates so finding the minimum and replacing it with its successor takes logarithmic time?",
      3: "Use a min-heap (priority queue) ordered by node value, achieving O(N log k) time and O(k) space for up to 10^4 lists.",
      4: "Filter out null list heads before inserting into the min-heap, and configure the comparator so smaller node values have higher priority. Whenever you pop a node, push its next node only if it is non-null.",
      5: "Create a min-heap ordered by node value and push the head of every non-empty list into it, alongside a dummy node and tail pointer. While the heap is not empty, pop the smallest node, attach it to tail, advance tail, and if the popped node has a next node, push that next node into the heap; finally return dummy's next pointer."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    ListNode* mergeKLists(std::vector<ListNode*>& lists) {\n        auto cmp = [](ListNode* a, ListNode* b) { return a->val > b->val; };\n        std::priority_queue<ListNode*, std::vector<ListNode*>, decltype(cmp)> pq(cmp);\n        for (auto* node : lists) if (node) pq.push(node);\n        ListNode dummy(0), *tail = &dummy;\n        while (!pq.empty()) {\n            ListNode* cur = pq.top(); pq.pop();\n            tail->next = cur; tail = tail->next;\n            if (cur->next) pq.push(cur->next);\n        }\n        return dummy.next;\n    }\n};`
    }
  },
  24: {
    title: "Swap Nodes in Pairs",
    keyIdea: "Track the node immediately preceding each pair so you can rewire prev -> second -> first -> nextPair without modifying node values.",
    approaches: [
      { name: "Iterative Pointer Rewiring with Dummy Node", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Step through pairs using a prev pointer and swap first and second nodes in place." }
    ],
    commonMistakes: [
      "Modifying node values instead of rewiring next pointers as required by the problem.",
      "Losing the pointer to the start of the next pair when rewiring first and second.",
      "Crashing on odd-length lists when second is null."
    ],
    draftHints: {
      1: "Your code likely crashes on odd-length lists when a trailing single node has no partner, or loses the rest of the list during pointer reassignment. Make sure you rewire links rather than editing node values.",
      2: "Swapping two adjacent nodes affects three links: the incoming link from the node before the pair, the link between the two nodes, and the outgoing link to the rest of the list. Why does keeping a handle on the node right before the pair make this clean?",
      3: "Use iterative linked list pointer manipulation with a dummy node before the head, running in O(n) time and O(1) space.",
      4: "Continue swapping only while both prev->next and prev->next->next exist, and save the nodes carefully before overwriting next pointers so the rest of the chain is never detached.",
      5: "Attach a dummy node before head and set a prev pointer to dummy. While prev has both a first and second node after it, point first's next to second's next, point second's next to first, point prev's next to second, and advance prev to first; finally return dummy's next pointer."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    ListNode* swapPairs(ListNode* head) {\n        ListNode dummy(0);\n        dummy.next = head;\n        ListNode* prev = &dummy;\n        while (prev->next && prev->next->next) {\n            ListNode* first = prev->next;\n            ListNode* second = first->next;\n            first->next = second->next;\n            second->next = first;\n            prev->next = second;\n            prev = first;\n        }\n        return dummy.next;\n    }\n};`
    }
  },
  25: {
    title: "Reverse Nodes in k-Group",
    keyIdea: "Before reversing a group, walk k steps ahead to confirm k nodes remain; if so, reverse those k links in place and connect the previous group's tail to the new group's head.",
    approaches: [
      { name: "Iterative Group Lookahead + In-Place Reversal", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Locate the kth node from groupPrev, reverse the k nodes between groupPrev and groupNext, and advance groupPrev." }
    ],
    commonMistakes: [
      "Reversing the final partial group when fewer than k nodes remain.",
      "Failing to connect the previous group's tail to the newly reversed group's head.",
      "Advancing groupPrev to the wrong node after reversal instead of the original group start (which is now the group's tail)."
    ],
    draftHints: {
      1: "Your solution likely reverses the leftover nodes at the end when fewer than k nodes remain, or disconnects consecutive reversed groups. Check how you verify group length and stitch groups together.",
      2: "A partial group at the end must stay untouched, which means you must check whether k nodes exist before flipping any links. Once a group of k nodes is reversed, which node becomes its new tail for connecting the next group?",
      3: "Use iterative in-place linked list reversal with a dummy head and k-step lookahead, achieving O(n) time and O(1) space.",
      4: "Find the kth node starting from groupPrev; if it is null, stop immediately. Reverse the k nodes by initializing prev to kth->next so the reversed group's tail automatically links to the next group, then update groupPrev to the old group head.",
      5: "Create a dummy node before head and set groupPrev to dummy. In a loop, walk k steps from groupPrev to find kth (breaking if null), save groupNext as kth's next, reverse the nodes from groupPrev's next up to kth while linking the tail to groupNext, connect groupPrev's next to kth, and move groupPrev to the old group start before returning dummy's next."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    ListNode* reverseKGroup(ListNode* head, int k) {\n        ListNode dummy(0);\n        dummy.next = head;\n        ListNode* groupPrev = &dummy;\n        while (true) {\n            ListNode* kth = groupPrev;\n            for (int i = 0; i < k && kth; ++i) kth = kth->next;\n            if (!kth) break;\n            ListNode* groupNext = kth->next;\n            ListNode *prev = groupNext, *curr = groupPrev->next;\n            while (curr != groupNext) {\n                ListNode* tmp = curr->next;\n                curr->next = prev;\n                prev = curr;\n                curr = tmp;\n            }\n            ListNode* oldStart = groupPrev->next;\n            groupPrev->next = kth;\n            groupPrev = oldStart;\n        }\n        return dummy.next;\n    }\n};`
    }
  },
  26: {
    title: "Remove Duplicates from Sorted Array",
    keyIdea: "Because the array is sorted, identical elements are adjacent; maintain a slow write index for the next unique element and scan with a fast read index.",
    approaches: [
      { name: "Same-Direction Read/Write Two Pointers", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Write nums[fast] to nums[slow] whenever nums[fast] != nums[slow - 1]." }
    ],
    commonMistakes: [
      "Allocating a new array or set instead of modifying nums in-place.",
      "Returning the wrong count k (off by one).",
      "Comparing nums[fast] with nums[fast + 1] and reading out of bounds."
    ],
    draftHints: {
      1: "Your solution likely uses extra memory instead of modifying the array in-place, or returns a count that is off by one. Remember the judge checks the first k slots of the original array.",
      2: "Since the input is already sorted, every duplicate sits immediately next to its first occurrence. How can one marker track where the next unique number should be written while another scans ahead for a value change?",
      3: "Use same-direction read/write two pointers in O(n) time and O(1) space for n <= 3 * 10^4.",
      4: "Keep the first element at index 0 as the initial unique value, start the write pointer at 1, and copy a scanned element into the write slot only when it differs from the last written unique element.",
      5: "If the array is empty return 0; otherwise initialize a write index at 1. Scan a read index from 1 to the end of the array: whenever the current element differs from the element at write index minus one, copy it to the write index and increment the write index, then return the write index."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int removeDuplicates(std::vector<int>& nums) {\n        if (nums.empty()) return 0;\n        int k = 1;\n        for (int i = 1; i < (int)nums.size(); ++i) {\n            if (nums[i] != nums[k - 1]) nums[k++] = nums[i];\n        }\n        return k;\n    }\n};`
    }
  },
  27: {
    title: "Remove Element",
    keyIdea: "Maintain a write index k for kept elements and copy every element not equal to val into nums[k++].",
    approaches: [
      { name: "Read/Write Two Pointers", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Scan through nums and overwrite nums[k++] whenever nums[i] != val." }
    ],
    commonMistakes: [
      "Using erase() inside a loop, turning O(n) into O(n^2) and skipping adjacent target elements.",
      "Failing on empty arrays or arrays where every element equals val.",
      "Returning the original array length instead of the kept element count k."
    ],
    draftHints: {
      1: "Your code likely skips consecutive occurrences of val when shifting elements, or fails on empty arrays or arrays where all elements match val. Check what value is returned.",
      2: "You only care about packing all non-target values into the front of the arrayâ€”anything past the kept count is ignored. How can a write cursor pack valid elements forward in one sweep?",
      3: "Use read/write two pointers in O(n) time and O(1) extra space.",
      4: "Advance a write pointer starting at 0 only when the scanned element does not equal val, avoiding costly element shifts or removals.",
      5: "Initialize a write index k to 0 and loop through every element in the array. Whenever an element is not equal to val, assign it to position k and increment k, then return k after the loop finishes."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int removeElement(std::vector<int>& nums, int val) {\n        int k = 0;\n        for (int x : nums) if (x != val) nums[k++] = x;\n        return k;\n    }\n};`
    }
  },
  28: {
    title: "Find the Index of the First Occurrence in a String",
    keyIdea: "Check each valid starting offset i from 0 to haystack.length - needle.length (or use KMP prefix table) to find the earliest full character-by-character match.",
    approaches: [
      { name: "Sliding Window Substring Comparison", timeComplexity: "O(n * m)", spaceComplexity: "O(1)", summary: "Test starting offsets i from 0 to n - m until all m characters of needle match." },
      { name: "KMP String Matching", timeComplexity: "O(n + m)", spaceComplexity: "O(m)", summary: "Precompute the longest proper prefix-suffix (LPS) array for needle to avoid re-comparing matched characters." }
    ],
    commonMistakes: [
      "Looping i up to haystack.length instead of haystack.length - needle.length, reading out of bounds.",
      "Using unsigned size subtraction (haystack.size() - needle.size()) when needle is longer than haystack, causing unsigned underflow.",
      "Returning the last match instead of the first occurrence."
    ],
    draftHints: {
      1: "Your solution likely crashes or loops infinitely when needle is longer than haystack due to unsigned length subtraction, or reads past the end of haystack. Check starting index bounds.",
      2: "A match of length m can only begin at indices where at least m characters remain in haystack. How can you test each valid starting position from left to right and stop at the very first complete match?",
      3: "Use sliding window string comparison (or KMP for guaranteed linear time) within the length <= 10^4 constraint.",
      4: "Guard the case where needle is longer than haystack upfront so subtraction never underflows, and verify every character of needle at each candidate start index.",
      5: "Let n be haystack's length and m be needle's length; if m is greater than n, return -1. Loop starting index i from 0 to n - m inclusive, compare characters j from 0 to m - 1 between haystack at i + j and needle at j, return i as soon as all m characters match, and return -1 if no starting index succeeds."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int strStr(std::string haystack, std::string needle) {\n        int n = haystack.size(), m = needle.size();\n        if (m > n) return -1;\n        for (int i = 0; i <= n - m; ++i) {\n            int j = 0;\n            while (j < m && haystack[i + j] == needle[j]) ++j;\n            if (j == m) return i;\n        }\n        return -1;\n    }\n};`
    }
  },
  29: {
    title: "Divide Two Integers",
    keyIdea: "Repeatedly subtract the largest doubled multiple of divisor (divisor * 2^k) that fits into the remaining dividend, adding 2^k to the quotient at each step.",
    approaches: [
      { name: "Exponential Doubling (Bit Shifting)", timeComplexity: "O(log^2(|dividend|))", spaceComplexity: "O(1)", summary: "Work with negative magnitudes (or 64-bit magnitudes) and double the divisor via bit shifts until it exceeds the remaining dividend." }
    ],
    commonMistakes: [
      "Overflowing when dividend == INT_MIN (-2^31) and divisor == -1 (result 2^31 exceeds INT_MAX).",
      "Taking abs(INT_MIN) in 32-bit signed integers, which overflows.",
      "Subtracting divisor one at a time in a loop, timing out on dividend = INT_MAX, divisor = 1."
    ],
    draftHints: {
      1: "Your code likely overflows when dividing -2,147,483,648 by -1 or taking the absolute value of -2,147,483,648, or times out when subtracting a small divisor one step at a time. Check extreme 32-bit limits.",
      2: "Subtracting the divisor once per step is too slow for huge numbers, but doubling the divisor repeatedly lets you subtract huge chunks at once. How many times can you double the divisor before it overtakes the remaining dividend?",
      3: "Use exponential doubling with bit shifts (or repeated addition), reducing runtime to logarithmic steps in O(1) space.",
      4: "Handle the sole overflow case (-2^31 divided by -1) upfront by clamping to 2^31 - 1, and convert both numbers to negative values (or wider magnitudes) so -2^31 never overflows during negation.",
      5: "If dividend is the minimum 32-bit integer and divisor is -1, return the maximum 32-bit integer. Record whether the signs differ, convert both numbers to negative values so no overflow occurs, and while dividend is at most divisor, double a temporary divisor and a step count as long as doubling stays at least dividend, subtract the doubled value, add the step count to the quotient, and apply the sign."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int divide(int dividend, int divisor) {\n        if (dividend == INT_MIN && divisor == -1) return INT_MAX;\n        bool neg = (dividend < 0) ^ (divisor < 0);\n        long long a = std::llabs((long long)dividend), b = std::llabs((long long)divisor), ans = 0;\n        while (a >= b) {\n            long long temp = b, mult = 1;\n            while ((temp << 1) <= a) { temp <<= 1; mult <<= 1; }\n            a -= temp;\n            ans += mult;\n        }\n        return neg ? -(int)ans : (int)ans;\n    }\n};`
    }
  },
  30: {
    title: "Substring with Concatenation of All Words",
    keyIdea: "Since every word has fixed length L, run a word-aligned sliding window starting at each offset 0..L-1, maintaining word frequency counts inside the current window.",
    approaches: [
      { name: "Word-Aligned Sliding Window with Frequency Maps", timeComplexity: "O(n * L)", spaceComplexity: "O(m)", summary: "For each offset 0..L-1, slide in chunks of L, shrinking from the left whenever a word count exceeds its target frequency." }
    ],
    commonMistakes: [
      "Only checking windows aligned at multiples of word length instead of all L starting offsets (0..L-1).",
      "Handling duplicate words in the words list improperly.",
      "Rebuilding the entire frequency map from scratch at every character index and getting TLE."
    ],
    draftHints: {
      1: "Your solution likely misses valid matches that do not start at multiples of word length (such as offset 1), mishandles duplicate words in the word list, or times out by rescanning every character. Check all starting alignments.",
      2: "Every word has the exact same length L, so stepping forward by L characters partitions the string into aligned word slots for a given starting offset. How many distinct starting offsets exist before the alignments repeat?",
      3: "Use a word-aligned sliding window paired with hash maps for target and current word frequencies, running in O(n) time across L offsets.",
      4: "Run L separate sliding windows starting at offsets 0 through L - 1, resetting the window immediately upon seeing an unknown word and advancing the left pointer by L whenever a valid word's count exceeds its required frequency.",
      5: "Build a required frequency map of all words, let L be one word's length and count be the number of words. For each offset from 0 to L - 1, maintain left and right pointers stepping by L, a window map, and a matched count: extract the next L-length word, reset if it is not in the required map, otherwise increment its window count, shrink left by L while its count exceeds the required count, and record left whenever matched count equals total words."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<int> findSubstring(std::string s, std::vector<std::string>& words) {\n        std::vector<int> res;\n        if (s.empty() || words.empty()) return res;\n        int n = s.size(), m = words.size(), L = words[0].size();\n        std::unordered_map<std::string, int> need;\n        for (auto& w : words) ++need[w];\n        for (int off = 0; off < L; ++off) {\n            int left = off, matched = 0;\n            std::unordered_map<std::string, int> win;\n            for (int right = off; right + L <= n; right += L) {\n                std::string w = s.substr(right, L);\n                if (!need.count(w)) { win.clear(); matched = 0; left = right + L; continue; }\n                ++win[w]; ++matched;\n                while (win[w] > need[w]) {\n                    std::string lw = s.substr(left, L);\n                    --win[lw]; --matched; left += L;\n                }\n                if (matched == m) res.push_back(left);\n            }\n        }\n        return res;\n    }\n};`
    }
  },
  31: {
    title: "Next Permutation",
    keyIdea: "Find the rightmost ascent nums[i] < nums[i + 1], swap nums[i] with the smallest element to its right that is strictly greater than nums[i], and reverse the descending suffix after i.",
    approaches: [
      { name: "Right-to-Left Pivot Scan + Suffix Reversal", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Locate pivot i from the right, swap with rightmost element > nums[i], and reverse i+1..n-1." }
    ],
    commonMistakes: [
      "Using <= instead of < when finding the pivot or successor, failing when duplicate numbers exist.",
      "Sorting the suffix in O(n log n) instead of reversing it in O(n) even though it is already non-increasing.",
      "Crashing when the entire array is descending (the largest permutation) instead of reversing the whole array."
    ],
    draftHints: {
      1: "Your code likely fails when the array is completely descending (such as [3, 2, 1]) or contains duplicate values (such as [1, 5, 1]). Check strict inequality comparisons and the wrap-around case.",
      2: "To make the smallest possible lexicographical increase, you want to modify the array as far to the right as possible. Once you find the rightmost position that still has a larger value after it, what should replace it and what order should the remaining tail take?",
      3: "Use a linear right-to-left scan with two pointers for suffix reversal, achieving O(n) time and O(1) in-place space.",
      4: "Use strict inequalities (< and >) when finding the pivot and its replacement so duplicate elements are skipped cleanly, and simply reverse the suffix since it is guaranteed to be non-increasing.",
      5: "Scan backward from n - 2 to find the first index i where nums[i] is strictly less than nums[i + 1]. If such an index exists, scan backward from the end to find the first index j where nums[j] is strictly greater than nums[i] and swap them; finally reverse the subarray from i + 1 to the end of the array."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    void nextPermutation(std::vector<int>& nums) {\n        int n = nums.size(), i = n - 2;\n        while (i >= 0 && nums[i] >= nums[i + 1]) --i;\n        if (i >= 0) {\n            int j = n - 1;\n            while (nums[j] <= nums[i]) --j;\n            std::swap(nums[i], nums[j]);\n        }\n        std::reverse(nums.begin() + i + 1, nums.end());\n    }\n};`
    }
  },
  32: {
    title: "Longest Valid Parentheses",
    keyIdea: "Keep a stack of unmatched indices seeded with -1 as the base boundary before the current valid region; whenever a ')' matches an opening index, compute i - stack.top().",
    approaches: [
      { name: "Index Stack with Base Sentinel", timeComplexity: "O(n)", spaceComplexity: "O(n)", summary: "Push -1 initially; push '(' indices, and on ')' pop and either update max(i - top) or push i as the new unmatched boundary." },
      { name: "Two-Pass Left/Right Counter Scan", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Scan left-to-right and right-to-left counting open and close parentheses, resetting whenever the wrong type exceeds the other." }
    ],
    commonMistakes: [
      "Pushing characters instead of indices onto the stack, losing track of substring lengths across adjacent valid blocks like '()()'.",
      "Forgetting to push -1 initially or failing to push the unmatched ')' index as the new boundary.",
      "Missing cases like '(()' if only scanning left-to-right with counters without a reverse pass."
    ],
    draftHints: {
      1: "Your solution likely fails on adjacent valid groups like '()()' or '(()' because it loses track of where the current valid span began. Check empty strings and unmatched closing brackets.",
      2: "A valid substring stretches all the way back to the index immediately following the last unmatched parenthesis before it. How can tracking indices rather than characters tell you the exact span length whenever a bracket closes?",
      3: "Use an index stack (or two-pass counter scan) in O(n) time to handle strings up to 3 * 10^4 characters.",
      4: "Seed the stack with -1 as the initial boundary before index 0, and whenever a closing bracket empties the stack, push its index to act as the new boundary for future valid substrings.",
      5: "Initialize a stack containing -1 and set max length to 0. Loop through each index i of the string: if the character is '(', push i; otherwise pop the top, and if the stack becomes empty push i as the new boundary, else update max length with i minus the current top of the stack."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int longestValidParentheses(std::string s) {\n        std::stack<int> st;\n        st.push(-1);\n        int best = 0;\n        for (int i = 0; i < (int)s.size(); ++i) {\n            if (s[i] == '(') st.push(i);\n            else {\n                st.pop();\n                if (st.empty()) st.push(i);\n                else best = std::max(best, i - st.top());\n            }\n        }\n        return best;\n    }\n};`
    }
  },
  33: {
    title: "Search in Rotated Sorted Array",
    keyIdea: "At every midpoint in a rotated sorted array, at least one of the two halves [low..mid] or [mid..high] is guaranteed to be strictly sorted, allowing you to test whether target lies inside that sorted half.",
    approaches: [
      { name: "Modified Binary Search", timeComplexity: "O(log n)", spaceComplexity: "O(1)", summary: "Identify which half is sorted by comparing nums[low] <= nums[mid], then check if target falls inside that half's range." }
    ],
    commonMistakes: [
      "Using strict < instead of <= when comparing nums[low] <= nums[mid], failing on two-element subarrays where mid == low.",
      "Checking target range against the unsorted half instead of the sorted half.",
      "Scanning linearly in O(n) instead of using binary search."
    ],
    draftHints: {
      1: "Your code likely fails on small 2-element rotated inputs like [3, 1] with target = 1, or picks the wrong half when the pivot sits on one side. Check inclusive boundary comparisons.",
      2: "Cutting a rotated sorted array at its midpoint always leaves at least one half completely sorted in ascending order. Once you identify which half is ordered, how can you tell for certain whether the target lives inside it?",
      3: "Use modified binary search in O(log n) time and O(1) space for n <= 5000.",
      4: "Compare the low element with the mid element using <= (so 2-element subarrays where mid equals low are handled properly), and only test target range membership on the guaranteed sorted half.",
      5: "Set low to 0 and high to n - 1. While low <= high, compute mid and return mid if nums[mid] equals target; if nums[low] <= nums[mid], check whether target lies between nums[low] and nums[mid] to narrow high to mid - 1 or else move low to mid + 1, and symmetrically handle the case where the right half is sorted."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int search(std::vector<int>& nums, int target) {\n        int lo = 0, hi = (int)nums.size() - 1;\n        while (lo <= hi) {\n            int mid = lo + (hi - lo) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[lo] <= nums[mid]) {\n                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;\n                else lo = mid + 1;\n            } else {\n                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;\n                else hi = mid - 1;\n            }\n        }\n        return -1;\n    }\n};`
    }
  },
  34: {
    title: "Find First and Last Position of Element in Sorted Array",
    keyIdea: "Run two separate binary searches: one biased left (shrinking high when nums[mid] >= target) to find the first occurrence, and one biased right (advancing low when nums[mid] <= target) to find the last.",
    approaches: [
      { name: "Two-Pass Left/Right Biased Binary Search", timeComplexity: "O(log n)", spaceComplexity: "O(1)", summary: "Find lower bound and upper bound in two O(log n) binary searches." }
    ],
    commonMistakes: [
      "Expanding linearly outward from the first found match, degrading to O(n) when all elements equal target.",
      "Infinite loop when computing mid = (low + high) / 2 while setting low = mid in the right-biased search.",
      "Failing on empty arrays or when target does not exist in nums."
    ],
    draftHints: {
      1: "Your solution likely degrades to O(n) time when all elements equal target, hangs in an infinite loop on duplicate elements, or fails on empty arrays. Check loop termination when duplicates exist.",
      2: "Finding a match is not enough to stop searching because identical values may continue to the left or right. How can you keep searching left after finding target to locate its start, and keep searching right to locate its end?",
      3: "Use two-pass binary search (lower-bound and upper-bound search) in O(log n) time and O(1) space for n <= 10^5.",
      4: "Record a candidate index whenever nums[mid] == target, then move high = mid - 1 in the first search to find the leftmost index and low = mid + 1 in the second search to find the rightmost indexâ€”avoiding any infinite loop on mid rounding.",
      5: "Write a helper that takes a boolean flag for finding the first position: run standard binary search, and whenever nums[mid] equals target, record mid as the answer and set high to mid - 1 if searching for the first position or low to mid + 1 if searching for the last; call it twice and return [-1, -1] if the first search finds nothing."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<int> searchRange(std::vector<int>& nums, int target) {\n        auto findBound = [&](bool first) {\n            int lo = 0, hi = (int)nums.size() - 1, ans = -1;\n            while (lo <= hi) {\n                int mid = lo + (hi - lo) / 2;\n                if (nums[mid] == target) {\n                    ans = mid;\n                    if (first) hi = mid - 1; else lo = mid + 1;\n                } else if (nums[mid] < target) lo = mid + 1;\n                else hi = mid - 1;\n            }\n            return ans;\n        };\n        int left = findBound(true);\n        if (left == -1) return {-1, -1};\n        return {left, findBound(false)};\n    }\n};`
    }
  },
  35: {
    title: "Search Insert Position",
    keyIdea: "Standard lower-bound binary search naturally leaves the low pointer at the exact insertion index where all elements to its left are strictly less than target.",
    approaches: [
      { name: "Lower-Bound Binary Search", timeComplexity: "O(log n)", spaceComplexity: "O(1)", summary: "Binary search with lo = 0, hi = n - 1; return mid if found, else return lo after the loop." }
    ],
    commonMistakes: [
      "Returning -1 instead of the insertion index lo when target is not found.",
      "Failing when target is smaller than nums[0] (should return 0) or larger than nums[n-1] (should return n).",
      "Using linear scan instead of O(log n) binary search."
    ],
    draftHints: {
      1: "Your code likely fails when target belongs before the first element (index 0) or after the last element (index n), or scans linearly instead of logarithmically. Check out-of-range targets.",
      2: "When narrowing a search range in a sorted list until the range collapses, every element before the lower pointer is strictly smaller than the target and every element after the upper pointer is larger. Where does that leave the lower pointer when the search finishes?",
      3: "Use standard lower-bound binary search in O(log n) time and O(1) space for n <= 10^4.",
      4: "Initialize low = 0 and high = n - 1, and when the loop exits without an exact match, return low directlyâ€”it automatically lands on 0 or n at the extremes.",
      5: "Set low to 0 and high to n - 1. While low is at most high, compute mid; if nums[mid] equals target return mid, if nums[mid] is less than target set low to mid + 1, otherwise set high to mid - 1, and return low once the loop finishes."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int searchInsert(std::vector<int>& nums, int target) {\n        int lo = 0, hi = (int)nums.size() - 1;\n        while (lo <= hi) {\n            int mid = lo + (hi - lo) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[mid] < target) lo = mid + 1;\n            else hi = mid - 1;\n        }\n        return lo;\n    }\n};`
    }
  },
  36: {
    title: "Valid Sudoku",
    keyIdea: "Map each filled cell (r, c) simultaneously to its row r, column c, and 3x3 box index (r / 3) * 3 + (c / 3) to verify no digit repeats in any of the three groups.",
    approaches: [
      { name: "Single-Pass Row/Col/Box Lookup Tables", timeComplexity: "O(1)", spaceComplexity: "O(1)", summary: "Track seen digits in 9x9 boolean/bitmask tables for rows, columns, and boxes in one pass over the 81 cells." }
    ],
    commonMistakes: [
      "Computing the 3x3 box index incorrectly (e.g., r / 3 + c / 3 instead of (r / 3) * 3 + (c / 3)).",
      "Forgetting to skip '.' empty cells.",
      "Trying to solve the Sudoku board instead of just validating existing digits."
    ],
    draftHints: {
      1: "Your solution likely miscalculates which 3x3 sub-box a cell belongs to, fails to skip '.' cells, or attempts to fill empty cells instead of only checking existing ones. Verify box indexing across all quadrants.",
      2: "Each filled cell belongs to three constraints at once: its row, its column, and one of the nine 3x3 sub-boxes. How can you express a cell's 3x3 box number (0 through 8) cleanly from its row and column?",
      3: "Use fixed-size boolean arrays or bitmasks (hash sets) for the 9 rows, 9 columns, and 9 boxes, validating all 81 cells in O(1) time and space.",
      4: "Compute the sub-box index as (row / 3) * 3 + (col / 3) so all nine boxes map to distinct indices 0 through 8, and skip any cell containing '.'.",
      5: "Create three 9-by-9 boolean tables for rows, columns, and boxes initialized to false. Scan every cell (r, c) from 0 to 8: skip if it is '.', convert the digit to index 0 through 8, compute box index (r / 3) * 3 + (c / 3), return false if the digit is already marked in that row, column, or box, otherwise mark all three true and return true at the end."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    bool isValidSudoku(std::vector<std::vector<char>>& board) {\n        bool rows[9][9] = {}, cols[9][9] = {}, boxes[9][9] = {};\n        for (int r = 0; r < 9; ++r) {\n            for (int c = 0; c < 9; ++c) {\n                if (board[r][c] == '.') continue;\n                int d = board[r][c] - '1', b = (r / 3) * 3 + (c / 3);\n                if (rows[r][d] || cols[c][d] || boxes[b][d]) return false;\n                rows[r][d] = cols[c][d] = boxes[b][d] = true;\n            }\n        }\n        return true;\n    }\n};`
    }
  },
  37: {
    title: "Sudoku Solver",
    keyIdea: "Collect all empty cells and fill them recursively using backtracking while maintaining O(1) row, column, and 3x3 box occupancy tables.",
    approaches: [
      { name: "Backtracking with O(1) Constraint Tables", timeComplexity: "O(9^E)", spaceComplexity: "O(1)", summary: "Pre-populate row/col/box tables from initial digits, then recursively try digits '1'-'9' on each empty cell and undo on dead ends." }
    ],
    commonMistakes: [
      "Overwriting the solved board during backtracking after the recursive call returns true.",
      "Scanning the entire row, column, and box from scratch on every candidate digit instead of using O(1) lookup tables.",
      "Forgetting to reset row/col/box flags alongside setting board[r][c] = '.' when backtracking."
    ],
    draftHints: {
      1: "Your code likely erases the completed solution while unwinding recursion after solving the last empty cell, or times out by rescanning rows and boxes repeatedly. Check how termination and state undo are handled.",
      2: "Each empty cell only allows digits not already present in its row, column, or 3x3 box, and making a guess may lead to a dead end several cells later. How can you undo a guess cleanly and stop immediately once every empty cell is filled?",
      3: "Use backtracking paired with O(1) boolean/bitmask lookup tables for rows, columns, and boxes.",
      4: "Pre-record all given digits into row, column, and box occupancy tables before starting, and return true immediately up the call stack once all empty cells are filled so the solved board is not wiped out during backtracking.",
      5: "Scan the board once to mark initial digits in row, column, and box tables and collect the coordinates of all '.' cells. Recursively process empty cell index idx: if idx equals the empty cell count return true; otherwise try digits 1 through 9 that are unused in that cell's row, column, and box, place the digit and mark all three tables, recurse to idx + 1 (returning true if it succeeds), and undo the placement and marks on failure."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    void solveSudoku(std::vector<std::vector<char>>& board) {\n        bool rows[9][9] = {}, cols[9][9] = {}, boxes[9][9] = {};\n        std::vector<std::pair<int, int>> empties;\n        for (int r = 0; r < 9; ++r) {\n            for (int c = 0; c < 9; ++c) {\n                if (board[r][c] == '.') empties.push_back({r, c});\n                else {\n                    int d = board[r][c] - '1', b = (r / 3) * 3 + (c / 3);\n                    rows[r][d] = cols[c][d] = boxes[b][d] = true;\n                }\n            }\n        }\n        auto dfs = [&](auto& self, int idx) -> bool {\n            if (idx == (int)empties.size()) return true;\n            auto [r, c] = empties[idx];\n            int b = (r / 3) * 3 + (c / 3);\n            for (int d = 0; d < 9; ++d) {\n                if (!rows[r][d] && !cols[c][d] && !boxes[b][d]) {\n                    board[r][c] = char('1' + d);\n                    rows[r][d] = cols[c][d] = boxes[b][d] = true;\n                    if (self(self, idx + 1)) return true;\n                    board[r][c] = '.';\n                    rows[r][d] = cols[c][d] = boxes[b][d] = false;\n                }\n            }\n            return false;\n        };\n        dfs(dfs, 0);\n    }\n};`
    }
  },
  38: {
    title: "Count and Say",
    keyIdea: "Iteratively run-length encode the current string n - 1 times by counting consecutive identical characters and appending '<count><digit>'.",
    approaches: [
      { name: "Iterative Run-Length Encoding", timeComplexity: "O(n * L)", spaceComplexity: "O(L)", summary: "Start with '1' and generate each next term by scanning contiguous runs of identical digits." }
    ],
    commonMistakes: [
      "Generating one step too many or too few (off-by-one loop count from 1 to n).",
      "Forgetting to flush the final run of identical characters after the inner loop ends.",
      "Using naive string concatenation in a tight loop without building cleanly."
    ],
    draftHints: {
      1: "Your solution likely drops the last group of digits at the end of a term, or performs one step too many (returning term n + 1 instead of n). Check n = 1 and run boundaries.",
      2: "Each term in the sequence is simply a run-length description of the previous term, starting from '1'. How do you group consecutive identical characters in a string and record each group's length followed by its character?",
      3: "Use iterative string simulation (run-length encoding) over n - 1 steps, easily handling n <= 30.",
      4: "Advance an index across each contiguous run of identical characters with an inner loop so every runâ€”including the final one at the end of the stringâ€”is naturally counted and appended.",
      5: "Start with current string equal to '1' and repeat n - 1 times: initialize an empty next string and an index i at 0, while i is less than the current string's length count how many consecutive characters match current[i], append that count followed by current[i] to next, advance i past the run, and replace current with next before returning it."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::string countAndSay(int n) {\n        std::string cur = "1";\n        for (int step = 1; step < n; ++step) {\n            std::string next;\n            int i = 0, m = cur.size();\n            while (i < m) {\n                int j = i;\n                while (j < m && cur[j] == cur[i]) ++j;\n                next += std::to_string(j - i) + cur[i];\n                i = j;\n            }\n            cur = std::move(next);\n        }\n        return cur;\n    }\n};`
    }
  },
  39: {
    title: "Combination Sum",
    keyIdea: "Sort candidates and explore combinations via backtracking; pass the same start index i when reusing candidates[i] unlimited times, and prune branches once candidates[i] > remaining target.",
    approaches: [
      { name: "Sorted Backtracking with Reuse", timeComplexity: "O(N^(T/M + 1))", spaceComplexity: "O(T/M)", summary: "Sort candidates, recurse from index start with remaining target, and break early when candidates[i] > remain." }
    ],
    commonMistakes: [
      "Generating duplicate permutations like [2, 2, 3] and [2, 3, 2] by looping from index 0 instead of start.",
      "Advancing to i + 1 instead of staying at i when the problem allows unlimited reuse of the same candidate.",
      "Forgetting to pop the chosen candidate after the recursive call."
    ],
    draftHints: {
      1: "Your solution likely outputs duplicate combinations in different orders (like [2, 3, 2] alongside [2, 2, 3]), or fails to reuse the same number multiple times. Check how candidate ordering is enforced.",
      2: "To prevent generating the same multiset in multiple orders, only allow choosing candidates at or after the current candidate's position. Since a number can be reused, what position should the next recursive step start from?",
      3: "Use backtracking on the sorted candidates array, which comfortably fits within candidates.length <= 30 and target <= 40.",
      4: "Sort the candidates first so you can break out of the loop as soon as a candidate exceeds the remaining target, and pass the current index i (not i + 1) into the recursive call to allow unlimited reuse without permutations.",
      5: "Sort the candidates array and start a recursive helper with start index 0, remaining target, and an empty path. When remaining target equals 0, add a copy of path to results; otherwise loop i from start to the end, break if candidates[i] exceeds remaining target, append candidates[i], recurse with index i and remaining target minus candidates[i], and pop candidates[i] afterward."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<std::vector<int>> combinationSum(std::vector<int>& candidates, int target) {\n        std::sort(candidates.begin(), candidates.end());\n        std::vector<std::vector<int>> res;\n        std::vector<int> path;\n        auto dfs = [&](auto& self, int start, int rem) -> void {\n            if (rem == 0) { res.push_back(path); return; }\n            for (int i = start; i < (int)candidates.size() && candidates[i] <= rem; ++i) {\n                path.push_back(candidates[i]);\n                self(self, i, rem - candidates[i]);\n                path.pop_back();\n            }\n        };\n        dfs(dfs, 0, target);\n        return res;\n    }\n};`
    }
  },
  40: {
    title: "Combination Sum II",
    keyIdea: "Sort candidates so identical values are adjacent; use each element at most once (recurse with i + 1) and skip duplicate values at the same recursion depth (i > start && candidates[i] == candidates[i - 1]).",
    approaches: [
      { name: "Sorted Backtracking with Depth-Level Duplicate Skip", timeComplexity: "O(2^n)", spaceComplexity: "O(n)", summary: "Sort candidates, skip i > start && candidates[i] == candidates[i-1], and recurse to i + 1." }
    ],
    commonMistakes: [
      "Skipping i > 0 instead of i > start, which prevents using valid duplicate numbers at deeper recursion levels (e.g., [1, 1, 6] for target = 8).",
      "Passing i instead of i + 1, reusing a single element multiple times.",
      "Using a set of vectors after generating exponential duplicates and getting TLE on arrays of repeated 1s."
    ],
    draftHints: {
      1: "Your solution likely outputs duplicate combinations when candidates contains repeated numbers, times out on inputs full of 1s, or misses valid combinations that use two copies of the same number like [1, 1, 6]. Check duplicate skipping at each recursion level.",
      2: "When identical numbers sit next to each other in sorted order, picking the second copy at the same decision point explores the exact same branch as picking the first copy. How do you skip duplicate choices at the current level while still allowing a second copy deeper down?",
      3: "Use sorted backtracking with level-wise duplicate pruning, avoiding exponential duplicate work for n <= 100.",
      4: "Sort candidates first, skip an element only when i > start and candidates[i] equals candidates[i - 1], and recurse to i + 1 so each index is used at most once.",
      5: "Sort the candidates array and start a recursive helper with start = 0, remaining = target, and an empty path. When remaining is 0, record path; otherwise loop i from start to the end, break if candidates[i] exceeds remaining, continue if i > start and candidates[i] equals candidates[i - 1], append candidates[i], recurse with i + 1 and remaining minus candidates[i], and pop afterward."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<std::vector<int>> combinationSum2(std::vector<int>& candidates, int target) {\n        std::sort(candidates.begin(), candidates.end());\n        std::vector<std::vector<int>> res;\n        std::vector<int> path;\n        auto dfs = [&](auto& self, int start, int rem) -> void {\n            if (rem == 0) { res.push_back(path); return; }\n            for (int i = start; i < (int)candidates.size() && candidates[i] <= rem; ++i) {\n                if (i > start && candidates[i] == candidates[i - 1]) continue;\n                path.push_back(candidates[i]);\n                self(self, i + 1, rem - candidates[i]);\n                path.pop_back();\n            }\n        };\n        dfs(dfs, 0, target);\n        return res;\n    }\n};`
    }
  },
  41: {
    title: "First Missing Positive",
    keyIdea: "For an array of length n, the answer must lie in [1, n + 1]; place each number x in 1..n into its home index x - 1 via cyclic swaps, then scan for the first index i where nums[i] != i + 1.",
    approaches: [
      { name: "In-Place Cyclic Sort / Index Placement", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Swap nums[i] with nums[nums[i] - 1] while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i], then find first mismatch." }
    ],
    commonMistakes: [
      "Infinite loop when swapping duplicate positive numbers (failing to check nums[nums[i] - 1] != nums[i]).",
      "Allocating a hash set or sorting in O(n log n), violating the O(n) time and O(1) auxiliary space constraints.",
      "Forgetting to return n + 1 when all integers 1..n are present."
    ],
    draftHints: {
      1: "Your solution likely enters an infinite loop on duplicate positive values (such as [1, 1]), fails when all numbers 1 through n are present, or violates the O(1) extra space requirement. Check duplicate swaps and full-range inputs.",
      2: "In an array of length n, the smallest missing positive integer can never exceed n + 1, so you can treat the array itself as a direct-address table where value v belongs at index v - 1. How can you swap numbers into their home slots in place?",
      3: "Use in-place cyclic placement (index hashing) to achieve O(n) time and O(1) auxiliary space for n <= 10^5.",
      4: "While the current element lies between 1 and n and does not equal the element already sitting at its target index nums[i] - 1, swap themâ€”checking inequality prevents infinite loops on duplicates.",
      5: "Loop index i from 0 to n - 1: while nums[i] is between 1 and n inclusive and nums[nums[i] - 1] differs from nums[i], swap nums[i] with nums[nums[i] - 1]. Then scan i from 0 to n - 1 and return i + 1 at the first index where nums[i] does not equal i + 1, or return n + 1 if all positions match."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int firstMissingPositive(std::vector<int>& nums) {\n        int n = nums.size();\n        for (int i = 0; i < n; ++i) {\n            while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {\n                std::swap(nums[i], nums[nums[i] - 1]);\n            }\n        }\n        for (int i = 0; i < n; ++i) if (nums[i] != i + 1) return i + 1;\n        return n + 1;\n    }\n};`
    }
  },
  42: {
    title: "Trapping Rain Water",
    keyIdea: "Water above any bar equals min(maxLeft, maxRight) - height[i]; using inward pointers from both ends, whichever side has the smaller current max boundary determines the water at that pointer immediately.",
    approaches: [
      { name: "Opposite-End Two Pointers", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Maintain left, right, leftMax, and rightMax; advance the side with the smaller max height and accumulate trapped water." },
      { name: "Prefix/Suffix Max Arrays", timeComplexity: "O(n)", spaceComplexity: "O(n)", summary: "Precompute leftMax[i] and rightMax[i] and sum max(0, min(leftMax[i], rightMax[i]) - height[i])." }
    ],
    commonMistakes: [
      "Comparing height[left] < height[right] without updating leftMax and rightMax properly.",
      "Using O(n^2) per-index scans and getting TLE when n reaches 2 * 10^4.",
      "Adding negative water when a bar is taller than the previous max."
    ],
    draftHints: {
      1: "Your solution likely times out on large elevation maps up to 20,000 bars, or miscalculates water levels when one side has a taller peak far away. Check boundary max tracking.",
      2: "The water trapped above a bar is capped by the shorter of the tallest wall to its left and the tallest wall to its right. If the left wall seen so far is shorter than the right wall seen so far, why do you already know the exact water level at the left pointer?",
      3: "Use the opposite-end two-pointers pattern with running left and right maximums, achieving O(n) time and O(1) space for n <= 2 * 10^4.",
      4: "Update leftMax and rightMax as the pointers move inward, and always process whichever pointer has the smaller height (or smaller running max) so the opposite side guarantees a tall enough containment wall.",
      5: "Initialize left at 0, right at n - 1, leftMax at 0, rightMax at 0, and water at 0. While left is less than right, if height[left] is less than height[right], update leftMax to the max of leftMax and height[left], add leftMax minus height[left] to water, and increment left; otherwise update rightMax, add rightMax minus height[right] to water, and decrement right."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int trap(std::vector<int>& height) {\n        int l = 0, r = (int)height.size() - 1, lMax = 0, rMax = 0, water = 0;\n        while (l < r) {\n            if (height[l] < height[r]) {\n                lMax = std::max(lMax, height[l]);\n                water += lMax - height[l++];\n            } else {\n                rMax = std::max(rMax, height[r]);\n                water += rMax - height[r--];\n            }\n        }\n        return water;\n    }\n};`
    }
  },
  43: {
    title: "Multiply Strings",
    keyIdea: "The product of digits num1[i] and num2[j] lands directly at positions i + j (carry/tens) and i + j + 1 (ones) in a result array of size m + n.",
    approaches: [
      { name: "Grade-School Positional Digit Array", timeComplexity: "O(m * n)", spaceComplexity: "O(m + n)", summary: "Accumulate pairwise digit products into pos[i + j + 1] and propagate carries into pos[i + j], then strip leading zeros." }
    ],
    commonMistakes: [
      "Returning an empty string instead of '0' when multiplying by '0' (such as '0' * '123').",
      "Converting the strings to integers, which overflows for 200-digit inputs.",
      "Misaligning positional indices when accumulating partial products."
    ],
    draftHints: {
      1: "Your code likely returns an empty string instead of '0' when either input is '0', or overflows integer types on 200-digit numbers. Check zero inputs and leading-zero trimming.",
      2: "When multiplying a digit at index i by a digit at index j from right to left, their product always contributes to two adjacent columns in the final answer. How long can the product of an m-digit and an n-digit number ever be?",
      3: "Simulate positional grade-school multiplication using an integer array of size m + n in O(m * n) time and O(m + n) space.",
      4: "Accumulate (num1[i] - '0') * (num2[j] - '0') + pos[i + j + 1] right to left, storing the ones digit at i + j + 1 and adding the carry to i + j, and handle the '0' edge case cleanly.",
      5: "If either input is '0' return '0'; otherwise create an integer array of size m + n filled with zeros. Loop i from m - 1 down to 0 and j from n - 1 down to 0, multiply the two digits plus pos[i + j + 1], set pos[i + j + 1] to sum modulo 10 and add sum divided by 10 to pos[i + j], then convert the array to a string skipping any leading zeros."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::string multiply(std::string num1, std::string num2) {\n        if (num1 == "0" || num2 == "0") return "0";\n        int m = num1.size(), n = num2.size();\n        std::vector<int> pos(m + n, 0);\n        for (int i = m - 1; i >= 0; --i) {\n            for (int j = n - 1; j >= 0; --j) {\n                int mul = (num1[i] - '0') * (num2[j] - '0') + pos[i + j + 1];\n                pos[i + j + 1] = mul % 10;\n                pos[i + j] += mul / 10;\n            }\n        }\n        std::string res;\n        for (int d : pos) if (!(res.empty() && d == 0)) res.push_back(char('0' + d));\n        return res.empty() ? "0" : res;\n    }\n};`
    }
  },
  44: {
    title: "Wildcard Matching",
    keyIdea: "Unlike regex '*', a wildcard '*' matches any sequence independently: either '*' matches empty (advance pattern) or consumes one character from s (stay at '*'), which can be solved in O(1) space with greedy backtracking pointers.",
    approaches: [
      { name: "Greedy Two-Pointer Backtracking", timeComplexity: "O(m * n) worst / O(m + n) avg", spaceComplexity: "O(1)", summary: "Record the latest '*' position in p and matching index in s, rewinding to starIdx + 1 and ++matchIdx on mismatches." },
      { name: "2D Dynamic Programming", timeComplexity: "O(m * n)", spaceComplexity: "O(m * n)", summary: "Compute dp[i][j] where dp[i][j] = dp[i][j-1] || dp[i-1][j] when p[j-1] == '*'." }
    ],
    commonMistakes: [
      "Confusing wildcard '*' (matches any sequence on its own) with regex '*' (quantifies the previous character).",
      "Failing when trailing '*' characters remain at the end of pattern p after s finishes.",
      "Exceeding memory or time limits with unmemoized recursion on strings of length 2000."
    ],
    draftHints: {
      1: "Your solution likely fails when trailing '*' characters remain at the end of the pattern after the text ends, or times out on long strings up to 2,000 characters. Also note '*' matches any sequence directly without needing a preceding character.",
      2: "Whenever you encounter '*', you can greedily assume it matches zero characters first and remember that fallback point. If a mismatch happens later, how can you rewind back to the most recent '*' and let it absorb one more text character?",
      3: "Use greedy two-pointer backtracking (or 2D dynamic programming) to handle lengths up to 2000 cleanly.",
      4: "Track the index of the most recent '*' and the text position where it started matching; on any mismatch, restore the pattern pointer to starIdx + 1 and advance the saved text match pointer by one, and finally consume any trailing '*' in the pattern.",
      5: "Initialize text pointer i = 0, pattern pointer j = 0, starIdx = -1, and matchIdx = 0. While i is less than s's length: if j is in bounds and p[j] is '?' or equals s[i], advance both i and j; else if j is in bounds and p[j] is '*', record starIdx = j and matchIdx = i and increment j; else if starIdx is not -1, set j = starIdx + 1, increment matchIdx, and set i = matchIdx; else return false. Finally advance j past any trailing '*' and return whether j equals p's length."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    bool isMatch(std::string s, std::string p) {\n        int i = 0, j = 0, star = -1, match = 0;\n        while (i < (int)s.size()) {\n            if (j < (int)p.size() && (p[j] == '?' || p[j] == s[i])) { ++i; ++j; }\n            else if (j < (int)p.size() && p[j] == '*') { star = j++; match = i; }\n            else if (star != -1) { j = star + 1; i = ++match; }\n            else return false;\n        }\n        while (j < (int)p.size() && p[j] == '*') ++j;\n        return j == (int)p.size();\n    }\n};`
    }
  },
  45: {
    title: "Jump Game II",
    keyIdea: "Treat each jump as a BFS level: track the farthest index reachable within the current jump's boundary, and increment the jump count whenever your scan reaches that boundary.",
    approaches: [
      { name: "Greedy Level-Boundary Scan", timeComplexity: "O(n)", spaceComplexity: "O(1)", summary: "Iterate i from 0 to n - 2, updating farthest = max(farthest, i + nums[i]) and jumping whenever i == currentEnd." }
    ],
    commonMistakes: [
      "Looping i up to n - 1 instead of n - 2, adding an extra unnecessary jump when landing exactly on the last index.",
      "Picking the largest local step nums[i] rather than the index that maximizes i + nums[i].",
      "Using O(n^2) DP when greedy O(n) is optimal for n <= 10^4."
    ],
    draftHints: {
      1: "Your solution likely adds an extra jump when landing directly on the final index, or gets stuck by picking the largest single jump value rather than the furthest reachable index. Check the loop upper bound.",
      2: "Think of all indices reachable in k jumps as a contiguous range. As you scan across the current range, how do you discover the furthest endpoint for jump k + 1 without exploring every path?",
      3: "Use a single-pass greedy algorithm tracking the current jump boundary and furthest reach, running in O(n) time and O(1) space.",
      4: "Stop the loop at n - 2 (the second-to-last index) so landing on n - 1 never triggers a redundant jump, and maximize i + nums[i] rather than nums[i] alone.",
      5: "Initialize jumps = 0, currentEnd = 0, and farthest = 0. Loop index i from 0 to n - 2: update farthest to the maximum of farthest and i + nums[i], and whenever i equals currentEnd, increment jumps and set currentEnd to farthest; return jumps after the loop."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    int jump(std::vector<int>& nums) {\n        int jumps = 0, curEnd = 0, farthest = 0;\n        for (int i = 0; i < (int)nums.size() - 1; ++i) {\n            farthest = std::max(farthest, i + nums[i]);\n            if (i == curEnd) { ++jumps; curEnd = farthest; }\n        }\n        return jumps;\n    }\n};`
    }
  },
  46: {
    title: "Permutations",
    keyIdea: "Build permutations of length n via backtracking by picking any unused element at each depth (or swapping elements into index depth).",
    approaches: [
      { name: "Backtracking with Used Flags", timeComplexity: "O(n * n!)", spaceComplexity: "O(n)", summary: "Track a boolean used array and build a path of length n recursively." },
      { name: "In-Place Swap Backtracking", timeComplexity: "O(n * n!)", spaceComplexity: "O(n)", summary: "Swap nums[idx] with nums[i] for i >= idx, recurse to idx + 1, and swap back." }
    ],
    commonMistakes: [
      "Forgetting to reset used[i] = false (or swap back) after returning from recursion.",
      "Passing a start index like in combinations instead of allowing any unused element.",
      "Failing on single-element inputs."
    ],
    draftHints: {
      1: "Your code likely misses permutations where an earlier number appears after a later number, or leaves elements permanently marked as used after the first branch. Check how choices are restored.",
      2: "Unlike combinations, order matters in a permutation, so any element not yet placed in the current arrangement is eligible for the next slot. How can you track which elements are already taken and release them when backtracking?",
      3: "Use backtracking with a boolean used array (or in-place swaps), running in O(n * n!) time for n <= 6.",
      4: "Loop through all indices 0 to n - 1 at every depth, skipping indices marked used, and always unmark used[i] and pop the element after the recursive call returns.",
      5: "Initialize an empty results list, an empty path, and a boolean used list of size n set to false. In a recursive helper, if the path length equals n, record a copy of path and return; otherwise loop i from 0 to n - 1, skip if used[i] is true, mark used[i] true and append nums[i], recurse, then pop nums[i] and reset used[i] to false."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<std::vector<int>> permute(std::vector<int>& nums) {\n        std::vector<std::vector<int>> res;\n        std::vector<int> path;\n        std::vector<bool> used(nums.size(), false);\n        auto dfs = [&](auto& self) -> void {\n            if (path.size() == nums.size()) { res.push_back(path); return; }\n            for (int i = 0; i < (int)nums.size(); ++i) {\n                if (used[i]) continue;\n                used[i] = true; path.push_back(nums[i]);\n                self(self);\n                path.pop_back(); used[i] = false;\n            }\n        };\n        dfs(dfs);\n        return res;\n    }\n};`
    }
  },
  47: {
    title: "Permutations II",
    keyIdea: "Sort nums so identical values are adjacent; during backtracking, skip nums[i] if it equals nums[i - 1] and nums[i - 1] was not used in the current path (enforcing a fixed relative order among duplicates).",
    approaches: [
      { name: "Sorted Backtracking with Used Flags", timeComplexity: "O(n * n!)", spaceComplexity: "O(n)", summary: "Sort nums and prune when i > 0 && nums[i] == nums[i-1] && !used[i-1]." }
    ],
    commonMistakes: [
      "Using in-place swaps without a per-level visited set, which fails to prevent duplicate permutations.",
      "Skipping when used[i - 1] is true instead of !used[i - 1], which still works but in reverse order, whereas forgetting to sort first breaks the check completely.",
      "Generating all n! permutations and deduplicating with a set afterward."
    ],
    draftHints: {
      1: "Your solution likely outputs duplicate permutations when nums contains repeated numbers (such as [1, 1, 2]), or fails to prune identical branches early. Check how identical values are ordered.",
      2: "If two copies of the same number are treated as interchangeable, picking the second copy before the first copy produces the exact same arrangement. How can sorting the input let you enforce that identical copies are always picked in left-to-right order?",
      3: "Use sorted backtracking with a boolean used array, pruning duplicate branches cleanly for n <= 8.",
      4: "Sort the array first, and skip index i whenever it is already used OR when nums[i] equals nums[i - 1] while nums[i - 1] is currently unused.",
      5: "Sort nums in ascending order and initialize a boolean used array of size n to false along with an empty path. In your recursive helper, record path when its length reaches n; otherwise loop i from 0 to n - 1, skip if used[i] is true or if i > 0 and nums[i] equals nums[i - 1] while used[i - 1] is false, mark used[i] true, append nums[i], recurse, and backtrack both."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<std::vector<int>> permuteUnique(std::vector<int>& nums) {\n        std::sort(nums.begin(), nums.end());\n        std::vector<std::vector<int>> res;\n        std::vector<int> path;\n        std::vector<bool> used(nums.size(), false);\n        auto dfs = [&](auto& self) -> void {\n            if (path.size() == nums.size()) { res.push_back(path); return; }\n            for (int i = 0; i < (int)nums.size(); ++i) {\n                if (used[i] || (i > 0 && nums[i] == nums[i - 1] && !used[i - 1])) continue;\n                used[i] = true; path.push_back(nums[i]);\n                self(self);\n                path.pop_back(); used[i] = false;\n            }\n        };\n        dfs(dfs);\n        return res;\n    }\n};`
    }
  },
  48: {
    title: "Rotate Image",
    keyIdea: "A 90-degree clockwise rotation decomposes into two elementary in-place matrix operations: transpose across the main diagonal, followed by reversing each row horizontally.",
    approaches: [
      { name: "Transpose + Row Reversal", timeComplexity: "O(n^2)", spaceComplexity: "O(1)", summary: "Swap matrix[i][j] with matrix[j][i] for j > i, then reverse every row." }
    ],
    commonMistakes: [
      "Looping j from 0 to n - 1 during transpose instead of j = i + 1, which swaps every pair twice and leaves the matrix unchanged.",
      "Allocating a secondary n x n matrix instead of rotating in place.",
      "Reversing columns instead of rows after transposing (which rotates 90 degrees counter-clockwise)."
    ],
    draftHints: {
      1: "Your code likely leaves the matrix unchanged because every element gets swapped twice, rotates counter-clockwise instead of clockwise, or allocates an extra matrix. Check loop bounds during diagonal swaps.",
      2: "Rotating a square grid 90 degrees clockwise can be broken into two simpler symmetry steps: reflecting across the main diagonal and reflecting horizontally. Which direction should you reflect after transposing to get a clockwise turn?",
      3: "Use in-place matrix manipulation (transpose followed by row reversal) in O(n^2) time and O(1) extra space for n <= 20.",
      4: "During the transpose step, loop column j starting from i + 1 so each pair above the diagonal is swapped exactly once, and then reverse each row left-to-right.",
      5: "Let n be the matrix dimension. First, loop row i from 0 to n - 1 and column j from i + 1 to n - 1, swapping matrix[i][j] with matrix[j][i]; second, loop over every row and reverse its elements from left to right."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    void rotate(std::vector<std::vector<int>>& matrix) {\n        int n = matrix.size();\n        for (int i = 0; i < n; ++i) {\n            for (int j = i + 1; j < n; ++j) std::swap(matrix[i][j], matrix[j][i]);\n        }\n        for (int i = 0; i < n; ++i) std::reverse(matrix[i].begin(), matrix[i].end());\n    }\n};`
    }
  },
  49: {
    title: "Group Anagrams",
    keyIdea: "Two strings are anagrams if and only if they share the exact same canonical representationâ€”either their sorted character sequence or their 26-letter frequency signature.",
    approaches: [
      { name: "Hash Map with Sorted String Key", timeComplexity: "O(n * k log k)", spaceComplexity: "O(n * k)", summary: "Sort a copy of each string as the grouping key and append the original string to its bucket." },
      { name: "Hash Map with 26-Letter Frequency Key", timeComplexity: "O(n * k)", spaceComplexity: "O(n * k)", summary: "Count character frequencies in a 26-slot array and encode as a delimited key." }
    ],
    commonMistakes: [
      "Sorting the string in place before pushing it into the group, destroying the original word.",
      "Building an un-delimited frequency key (e.g., [1, 11] vs [11, 1] both turning into '111').",
      "Failing on empty strings or single-character strings."
    ],
    draftHints: {
      1: "Your solution likely overwrites the original words with sorted characters, fails when empty strings appear, or collides distinct letter counts when building a key without delimiters. Check how original strings are preserved.",
      2: "Two words belong in the same group if and only if they contain the exact same multiset of letters. How can you transform every word into a single canonical signature that is identical for all anagrams?",
      3: "Use a hash map keyed by each word's canonical signature (sorted copy or 26-letter frequency encoding), grouping all n <= 10^4 strings in linear or near-linear time.",
      4: "Always sort a copy of the word for the lookup key rather than mutating the original string, or delimit the 26-letter counts with a separator so multi-digit counts like 1 and 11 never collide with 11 and 1.",
      5: "Create an empty map from canonical string keys to lists of strings. For each word in the input array, copy the word and sort the copy (or build a delimited 26-letter frequency string) to form its key, append the original word to that key's list in the map, and finally collect all lists from the map into the result."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    std::vector<std::vector<std::string>> groupAnagrams(std::vector<std::string>& strs) {\n        std::unordered_map<std::string, std::vector<std::string>> groups;\n        for (const auto& s : strs) {\n            std::string key = s;\n            std::sort(key.begin(), key.end());\n            groups[key].push_back(s);\n        }\n        std::vector<std::vector<std::string>> res;\n        for (auto& [k, v] : groups) res.push_back(std::move(v));\n        return res;\n    }\n};`
    }
  },
  50: {
    title: "Pow(x, n)",
    keyIdea: "Use binary exponentiation (exponentiation by squaring): square the base and halve the exponent at each step, multiplying into the result whenever the current exponent bit is odd.",
    approaches: [
      { name: "Iterative Binary Exponentiation", timeComplexity: "O(log |n|)", spaceComplexity: "O(1)", summary: "Convert n to a 64-bit integer, invert x if n < 0, and repeatedly square x while halving n." }
    ],
    commonMistakes: [
      "32-bit signed integer overflow when negating n = -2^31 (-2147483648).",
      "Multiplying x repeatedly n times in O(|n|) time and timing out when n = 2^31 - 1.",
      "Forgetting to take 1.0 / x when n is negative."
    ],
    draftHints: {
      1: "Your code likely overflows when n is -2,147,483,648, fails on negative exponents, or times out when multiplying x billions of times in a linear loop. Check exponent negation and step count.",
      2: "Notice that x^10 equals (x^2)^5, which cuts the remaining work in half in a single multiplication. How can squaring the base and halving the exponent compute any power in logarithmic steps?",
      3: "Use binary exponentiation (exponentiation by squaring) in O(log |n|) time and O(1) space.",
      4: "Promote the exponent n to a 64-bit integer before negating it so -2^31 does not overflow, and invert the base (x = 1 / x) when the exponent is negative.",
      5: "Store the exponent in a 64-bit integer variable; if it is negative, replace x with 1.0 / x and negate the exponent. Initialize result to 1.0, and while the exponent is positive, multiply result by x whenever the exponent is odd, square x, and integer-divide the exponent by 2 before returning result."
    },
    referenceSolution: {
      cpp: `class Solution {\npublic:\n    double myPow(double x, int n) {\n        long long exp = n;\n        if (exp < 0) { x = 1.0 / x; exp = -exp; }\n        double res = 1.0;\n        while (exp > 0) {\n            if (exp & 1) res *= x;\n            x *= x;\n            exp >>= 1;\n        }\n        return res;\n    }\n};`
    }
  }
};

module.exports = { knowledgeBases };

