export interface CommentParseResult {
  hasComment: boolean;
  comment?: string;
  rest: string;
}

export class CommentParser {
  parse(str: string): CommentParseResult {
    let match = str.match(/^((?:"(?:\\.|[^"\\])*"|(?!\/\/|;).)*)(\/\/|;)/);
    return match
      ? {
          hasComment: true,
          comment: str.substring(match[0].length),
          rest: match[1],
        }
      : {
          hasComment: false,
          rest: str,
        };
  }
}
