import type { CodingChallenge, CodingLanguage } from "@/types/api";
import { asArray, pickVal } from "./utils";

const starterParameterNames = (methodName: string, count: number): string[] => {
  const known: Record<string, string[]> = {
    twoSum: ["nums", "target"],
    reverseString: ["s"],
    containsDuplicate: ["nums"],
    binarySearch: ["nums", "target"],
    maxSubArray: ["nums"],
    isValid: ["s"],
    firstUniqChar: ["s"],
    productExceptSelf: ["nums"],
    lengthOfLongestSubstring: ["s"],
    trap: ["height"],
    maxProfit: ["prices"],
    findPeakElement: ["nums"],
  };
  const names = known[methodName] || [];
  return Array.from({ length: count }, (_, i) => names[i] || `arg${i + 1}`);
};

export function starterCodeFor(
  challenge: CodingChallenge | null | undefined,
  language: CodingLanguage,
): string {
  if (!challenge) return "";
  const methodName = pickVal(challenge, ["methodName"], "solution");
  const returnType = pickVal(challenge, ["returnType"], "int");
  const parameterTypes = asArray<string>(challenge.parameterTypes);
  const names = starterParameterNames(methodName, parameterTypes.length);

  if (language === "Python") {
    const pythonType = (type: string) =>
      ({
        int: "int",
        long: "int",
        double: "float",
        boolean: "bool",
        String: "str",
        "int[]": "list[int]",
        "long[]": "list[int]",
        "String[]": "list[str]",
        "List<Integer>": "list[int]",
      })[type] || "object";

    const pythonDefault =
      ({
        int: "-1",
        long: "-1",
        double: "0.0",
        boolean: "False",
        String: "''",
        "int[]": "[]",
        "long[]": "[]",
        "String[]": "[]",
        "List<Integer>": "[]",
      })[returnType] || "None";

    const params = parameterTypes.map(
      (type, i) => `${names[i]}: ${pythonType(type)}`,
    );

    return `class Solution:\n    def ${methodName}(self${params.length ? `, ${params.join(", ")}` : ""}):\n        # Write your solution here\n        return ${pythonDefault}\n`;
  }

  const javaDefault =
    ({
      int: "-1",
      long: "-1L",
      double: "0.0",
      boolean: "false",
      String: '""',
      "int[]": "new int[]{}",
      "long[]": "new long[]{}",
      "String[]": "new String[]{}",
      "List<Integer>": "new ArrayList<>()",
    })[returnType] || "null";

  const params = parameterTypes.map((type, i) => `${type} ${names[i]}`);
  return `import java.util.*;\n\nclass Solution {\n    public ${returnType} ${methodName}(${params.join(", ")}) {\n        // Write your solution here\n        return ${javaDefault};\n    }\n}\n`;
}

